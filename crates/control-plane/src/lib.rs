use axum::{
    Json, Router,
    extract::{
        DefaultBodyLimit, Path, Query, State, WebSocketUpgrade,
        ws::{Message, WebSocket},
    },
    http::{HeaderValue, Method, StatusCode, header::CONTENT_TYPE},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use chrono::Utc;
use foundry_domain::DomainError;
use foundry_protocol::{
    ClientMessage, CommandEnvelope, ErrorCode, ErrorEnvelope, EventEnvelope, EventFilters,
    FixtureIncrement, PROTOCOL_VERSION, ProtocolError, QueryResponse, ServerMessage,
};
use foundry_storage::{Storage, StorageError};
use futures::{SinkExt, StreamExt};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::sync::Arc;
use tokio::sync::broadcast;
use tower_http::cors::CorsLayer;
use uuid::Uuid;

#[derive(Clone)]
pub struct AppState {
    pub storage: Storage,
    events: broadcast::Sender<EventEnvelope>,
    pub default_workspace_id: Arc<str>,
}

impl AppState {
    pub fn new(storage: Storage, default_workspace_id: impl Into<Arc<str>>) -> Self {
        let (events, _) = broadcast::channel(512);
        Self {
            storage,
            events,
            default_workspace_id: default_workspace_id.into(),
        }
    }

    pub async fn drain_outbox(&self) -> Result<usize, StorageError> {
        let pending = self.storage.unpublished_events(1000).await?;
        let count = pending.len();
        for event in pending {
            let _ = self.events.send(event.clone());
            self.storage.mark_published(&event.event_id).await?;
        }
        Ok(count)
    }
}

pub fn app(state: AppState) -> Router {
    let cors = CorsLayer::new()
        .allow_origin([
            HeaderValue::from_static("http://localhost:1420"),
            HeaderValue::from_static("http://127.0.0.1:1420"),
            HeaderValue::from_static("http://tauri.localhost"),
            HeaderValue::from_static("tauri://localhost"),
        ])
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([CONTENT_TYPE]);
    Router::new()
        .route("/health/live", get(live))
        .route("/health/ready", get(ready))
        .route("/v1/commands/{name}", post(command))
        .route("/v1/queries/workspace.dashboard", get(dashboard))
        .route("/v1/events", get(events))
        .layer(DefaultBodyLimit::max(1024 * 1024))
        .layer(cors)
        .with_state(state)
}

#[derive(Serialize)]
struct LiveHealth {
    status: &'static str,
}
async fn live() -> Json<LiveHealth> {
    Json(LiveHealth { status: "live" })
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ReadyHealth {
    status: &'static str,
    subsystems: Value,
}
async fn ready(State(state): State<AppState>) -> (StatusCode, Json<ReadyHealth>) {
    let db = state.storage.database_ready().await;
    let status = if db { "ready" } else { "not_ready" };
    (
        if db {
            StatusCode::OK
        } else {
            StatusCode::SERVICE_UNAVAILABLE
        },
        Json(ReadyHealth {
            status,
            subsystems: json!({"database": if db { "ready" } else { "unavailable" }, "migrations": if db { "ready" } else { "unknown" }, "outbox": "ready"}),
        }),
    )
}

async fn command(
    State(state): State<AppState>,
    Path(name): Path<String>,
    Json(envelope): Json<CommandEnvelope>,
) -> Result<Json<foundry_protocol::CommandOutcome>, ApiError> {
    validate_envelope(&name, &envelope)?;
    if name != "fixture.increment" {
        return Err(ApiError::new(
            StatusCode::NOT_FOUND,
            ErrorCode::NotFound,
            "Unknown command",
            false,
        ));
    }
    let input: FixtureIncrement =
        serde_json::from_value(envelope.payload.clone()).map_err(|_| {
            ApiError::new(
                StatusCode::BAD_REQUEST,
                ErrorCode::ValidationFailed,
                "Invalid fixture.increment payload",
                false,
            )
        })?;
    let (outcome, event) = state
        .storage
        .increment_fixture(&name, &envelope, input)
        .await
        .map_err(ApiError::from)?;
    if let Some(event) = event {
        let _ = state.events.send(event.clone());
        state
            .storage
            .mark_published(&event.event_id)
            .await
            .map_err(ApiError::from)?;
    }
    Ok(Json(outcome))
}

fn validate_envelope(name: &str, envelope: &CommandEnvelope) -> Result<(), ApiError> {
    if envelope.protocol_version != PROTOCOL_VERSION {
        return Err(ApiError::new(
            StatusCode::BAD_REQUEST,
            ErrorCode::ValidationFailed,
            "Unsupported protocol version",
            false,
        ));
    }
    if name.is_empty()
        || envelope.command_id.is_empty()
        || envelope.idempotency_key.is_empty()
        || envelope.actor.id.is_empty()
        || envelope.workspace_id.is_empty()
    {
        return Err(ApiError::new(
            StatusCode::BAD_REQUEST,
            ErrorCode::ValidationFailed,
            "Required envelope field is empty",
            false,
        ));
    }
    Ok(())
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct DashboardQuery {
    workspace_id: Option<String>,
}
async fn dashboard(
    State(state): State<AppState>,
    Query(query): Query<DashboardQuery>,
) -> Result<Json<QueryResponse<foundry_protocol::DashboardProjection>>, ApiError> {
    let workspace_id = query
        .workspace_id
        .unwrap_or_else(|| state.default_workspace_id.to_string());
    let (data, sequence) = state
        .storage
        .dashboard(&workspace_id)
        .await
        .map_err(ApiError::from)?;
    Ok(Json(QueryResponse {
        projection_version: data.revision,
        data,
        as_of_sequence: sequence,
        generated_at: Utc::now(),
    }))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct EventsQuery {
    workspace_id: Option<String>,
}
async fn events(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
    Query(query): Query<EventsQuery>,
) -> Response {
    let workspace_id = query
        .workspace_id
        .unwrap_or_else(|| state.default_workspace_id.to_string());
    ws.on_upgrade(move |socket| event_session(socket, state, workspace_id))
}

async fn event_session(socket: WebSocket, state: AppState, workspace_id: String) {
    let (mut sender, mut receiver) = socket.split();
    let Some(Ok(Message::Text(text))) = receiver.next().await else {
        return;
    };
    let Ok(ClientMessage::Subscribe {
        subscription_id,
        after_sequence,
        filters,
    }) = serde_json::from_str(text.as_str())
    else {
        let _ = send_server(
            &mut sender,
            &ServerMessage::Error {
                error: safe_error(
                    ErrorCode::ValidationFailed,
                    "First WebSocket message must be subscribe",
                    false,
                ),
            },
        )
        .await;
        return;
    };
    let mut live = state.events.subscribe();
    let oldest = state
        .storage
        .oldest_sequence(&workspace_id)
        .await
        .ok()
        .flatten();
    if let Some(oldest) = oldest
        && after_sequence > 0
        && after_sequence < oldest - 1
    {
        let _ = send_server(
            &mut sender,
            &ServerMessage::ResyncRequired {
                subscription_id,
                oldest_available_sequence: oldest,
            },
        )
        .await;
        return;
    }
    if send_server(
        &mut sender,
        &ServerMessage::Subscribed {
            subscription_id: subscription_id.clone(),
            after_sequence,
        },
    )
    .await
    .is_err()
    {
        return;
    }
    let mut last = after_sequence;
    match state
        .storage
        .events_after(&workspace_id, after_sequence, 1000)
        .await
    {
        Ok(replay) => {
            for event in replay {
                last = last.max(event.sequence);
                if matches_filters(&event, &filters)
                    && send_server(
                        &mut sender,
                        &ServerMessage::Event {
                            subscription_id: subscription_id.clone(),
                            event: Box::new(event),
                        },
                    )
                    .await
                    .is_err()
                {
                    return;
                }
            }
        }
        Err(_) => return,
    }
    loop {
        tokio::select! {
            incoming = receiver.next() => match incoming {
                Some(Ok(Message::Close(_))) | None | Some(Err(_)) => return,
                _ => {},
            },
            event = live.recv() => match event {
                Ok(event) => {
                    if event.workspace_id != workspace_id || event.sequence <= last { continue; }
                    last = event.sequence;
                    if matches_filters(&event, &filters) && send_server(&mut sender, &ServerMessage::Event { subscription_id: subscription_id.clone(), event: Box::new(event) }).await.is_err() { return; }
                },
                Err(broadcast::error::RecvError::Lagged(_)) => {
                    let Ok(replay) = state.storage.events_after(&workspace_id, last, 1000).await else { return };
                    for event in replay { last=last.max(event.sequence); if matches_filters(&event,&filters) && send_server(&mut sender,&ServerMessage::Event { subscription_id:subscription_id.clone(),event: Box::new(event) }).await.is_err(){return;} }
                },
                Err(broadcast::error::RecvError::Closed) => return,
            }
        }
    }
}

fn matches_filters(event: &EventEnvelope, filters: &EventFilters) -> bool {
    (filters.project_ids.is_empty()
        || event
            .project_id
            .as_ref()
            .is_some_and(|id| filters.project_ids.contains(id)))
        && (filters.event_prefixes.is_empty()
            || filters
                .event_prefixes
                .iter()
                .any(|prefix| event.event_type.starts_with(prefix)))
}

async fn send_server(
    sender: &mut futures::stream::SplitSink<WebSocket, Message>,
    message: &ServerMessage,
) -> Result<(), ()> {
    let text = serde_json::to_string(message).map_err(|_| ())?;
    sender
        .send(Message::Text(text.into()))
        .await
        .map_err(|_| ())
}

#[derive(Debug)]
pub struct ApiError {
    status: StatusCode,
    body: ErrorEnvelope,
}
impl ApiError {
    fn new(status: StatusCode, code: ErrorCode, message: &str, retryable: bool) -> Self {
        Self {
            status,
            body: ErrorEnvelope {
                error: ProtocolError {
                    code,
                    message: message.into(),
                    retryable,
                    correlation_id: prefixed("cor"),
                    details: Value::Null,
                },
            },
        }
    }
}
impl From<StorageError> for ApiError {
    fn from(error: StorageError) -> Self {
        match error {
            StorageError::WorkspaceNotFound => Self::new(
                StatusCode::NOT_FOUND,
                ErrorCode::NotFound,
                "Workspace not found",
                false,
            ),
            StorageError::IdempotencyConflict => Self::new(
                StatusCode::CONFLICT,
                ErrorCode::RevisionConflict,
                "Idempotency key was reused with a different request",
                false,
            ),
            StorageError::Domain(domain) => {
                let status = if matches!(domain, DomainError::RevisionConflict { .. }) {
                    StatusCode::CONFLICT
                } else {
                    StatusCode::BAD_REQUEST
                };
                let mut result = Self::new(
                    status,
                    domain.code(),
                    &domain.to_string(),
                    domain.retryable(),
                );
                result.body.error.details = domain.details();
                result
            }
            other => {
                tracing::error!(error=%other, "storage request failed");
                Self::new(
                    StatusCode::INTERNAL_SERVER_ERROR,
                    ErrorCode::InternalError,
                    "Internal control-plane error",
                    true,
                )
            }
        }
    }
}
impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.status, Json(self.body)).into_response()
    }
}

fn safe_error(code: ErrorCode, message: &str, retryable: bool) -> ProtocolError {
    ProtocolError {
        code,
        message: message.into(),
        retryable,
        correlation_id: prefixed("cor"),
        details: Value::Null,
    }
}
fn prefixed(prefix: &str) -> String {
    format!("{prefix}_{}", Uuid::now_v7().simple())
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        body::{Body, to_bytes},
        http::{Request, header::CONTENT_TYPE},
    };
    use tower::ServiceExt;

    async fn test_app() -> Router {
        let storage = Storage::connect("sqlite::memory:").await.unwrap();
        storage
            .initialize_workspace("wsp_test", "Test")
            .await
            .unwrap();
        app(AppState::new(storage, "wsp_test"))
    }

    #[tokio::test]
    async fn health_and_dashboard_are_real_projections() {
        let app = test_app().await;
        let ready = app
            .clone()
            .oneshot(Request::get("/health/ready").body(Body::empty()).unwrap())
            .await
            .unwrap();
        assert_eq!(ready.status(), StatusCode::OK);
        let dashboard = app
            .oneshot(
                Request::get("/v1/queries/workspace.dashboard")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let body: Value =
            serde_json::from_slice(&to_bytes(dashboard.into_body(), 64 * 1024).await.unwrap())
                .unwrap();
        assert_eq!(body["data"]["fixtureValue"], 0);
        assert_eq!(body["asOfSequence"], 0);
    }

    #[tokio::test]
    async fn command_updates_query_and_returns_completed_outcome() {
        let app = test_app().await;
        let command = json!({
            "protocolVersion":"1.0", "commandId":"cmd_test", "idempotencyKey":"once",
            "actor":{"type":"user","id":"usr_owner"}, "workspaceId":"wsp_test",
            "expectedRevision":0, "sentAt":"2026-08-11T18:00:00Z", "payload":{"amount":3}
        });
        let response = app
            .clone()
            .oneshot(
                Request::post("/v1/commands/fixture.increment")
                    .header(CONTENT_TYPE, "application/json")
                    .body(Body::from(command.to_string()))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        let outcome: Value =
            serde_json::from_slice(&to_bytes(response.into_body(), 64 * 1024).await.unwrap())
                .unwrap();
        assert_eq!(outcome["status"], "completed");
        assert_eq!(outcome["acceptedSequence"], 1);

        let response = app
            .oneshot(
                Request::get("/v1/queries/workspace.dashboard")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let dashboard: Value =
            serde_json::from_slice(&to_bytes(response.into_body(), 64 * 1024).await.unwrap())
                .unwrap();
        assert_eq!(dashboard["data"]["fixtureValue"], 3);
        assert_eq!(dashboard["data"]["revision"], 1);
    }
}
