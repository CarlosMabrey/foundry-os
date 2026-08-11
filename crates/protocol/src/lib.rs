//! Wire contracts generated conceptually from `schemas/protocol/v1`.
//! Schema changes and these types must land together until automated generation is added.

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;

pub const PROTOCOL_VERSION: &str = "1.0";

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Actor {
    #[serde(rename = "type")]
    pub kind: String,
    pub id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub session_id: Option<String>,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct CommandEnvelope {
    pub protocol_version: String,
    pub command_id: String,
    pub idempotency_key: String,
    pub actor: Actor,
    pub workspace_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub expected_revision: Option<i64>,
    pub sent_at: DateTime<Utc>,
    pub payload: Value,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct CommandOutcome {
    pub command_id: String,
    pub status: CommandStatus,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub operation_id: Option<String>,
    pub accepted_sequence: i64,
    pub correlation_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub result: Option<Value>,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum CommandStatus {
    Accepted,
    Completed,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct QueryResponse<T> {
    pub data: T,
    pub projection_version: i64,
    pub as_of_sequence: i64,
    pub generated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct AggregateRef {
    pub r#type: String,
    pub id: String,
    pub revision: i64,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct EventEnvelope {
    pub protocol_version: String,
    pub event_id: String,
    pub sequence: i64,
    #[serde(rename = "type")]
    pub event_type: String,
    pub occurred_at: DateTime<Utc>,
    pub recorded_at: DateTime<Utc>,
    pub workspace_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub project_id: Option<String>,
    pub correlation_id: String,
    pub causation_id: String,
    pub actor: Actor,
    pub aggregate: AggregateRef,
    pub data: Value,
    pub redaction: String,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ErrorEnvelope {
    pub error: ProtocolError,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ProtocolError {
    pub code: ErrorCode,
    pub message: String,
    pub retryable: bool,
    pub correlation_id: String,
    #[serde(default, skip_serializing_if = "Value::is_null")]
    pub details: Value,
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ErrorCode {
    ValidationFailed,
    AuthenticationRequired,
    CapabilityDenied,
    RevisionConflict,
    InvalidStateTransition,
    NotFound,
    ProviderUnavailable,
    AdapterCapabilityUnsupported,
    WorktreeDirty,
    WorktreeConflict,
    RuntimeUnhealthy,
    VerificationFailed,
    VerificationStale,
    IndexStale,
    RateLimited,
    OperationInProgress,
    InternalError,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(
    tag = "type",
    rename_all = "snake_case",
    rename_all_fields = "camelCase"
)]
pub enum ClientMessage {
    Subscribe {
        subscription_id: String,
        after_sequence: i64,
        #[serde(default)]
        filters: EventFilters,
    },
    Ack {
        subscription_id: String,
        sequence: i64,
    },
}

#[derive(Clone, Debug, Default, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct EventFilters {
    #[serde(default)]
    pub project_ids: Vec<String>,
    #[serde(default)]
    pub event_prefixes: Vec<String>,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq)]
#[serde(
    tag = "type",
    rename_all = "snake_case",
    rename_all_fields = "camelCase"
)]
pub enum ServerMessage {
    Subscribed {
        subscription_id: String,
        after_sequence: i64,
    },
    Event {
        subscription_id: String,
        event: Box<EventEnvelope>,
    },
    ResyncRequired {
        subscription_id: String,
        oldest_available_sequence: i64,
    },
    Error {
        error: ProtocolError,
    },
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct FixtureIncrement {
    pub amount: i64,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct DashboardProjection {
    pub workspace_id: String,
    pub fixture_value: i64,
    pub revision: i64,
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn stable_error_code() {
        assert_eq!(
            serde_json::to_value(ErrorCode::RevisionConflict).unwrap(),
            "REVISION_CONFLICT"
        );
    }

    #[test]
    fn websocket_fields_use_documented_casing() {
        let message: ClientMessage = serde_json::from_value(serde_json::json!({
            "type":"subscribe", "subscriptionId":"sub_1", "afterSequence":3,
            "filters":{"eventPrefixes":["runtime."]}
        }))
        .unwrap();
        assert!(matches!(
            message,
            ClientMessage::Subscribe {
                after_sequence: 3,
                ..
            }
        ));
        let serialized = serde_json::to_value(ServerMessage::Subscribed {
            subscription_id: "sub_1".into(),
            after_sequence: 3,
        })
        .unwrap();
        assert_eq!(serialized["subscriptionId"], "sub_1");
        assert_eq!(serialized["afterSequence"], 3);
    }
}
