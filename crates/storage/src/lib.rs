use chrono::Utc;
use foundry_domain::{DomainError, FixtureState};
use foundry_protocol::{
    AggregateRef, CommandEnvelope, CommandOutcome, CommandStatus, DashboardProjection,
    EventEnvelope, FixtureIncrement, PROTOCOL_VERSION,
};
use serde_json::json;
use sqlx::{
    Row, SqlitePool,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions, SqliteRow},
};
use std::{str::FromStr, time::Duration};
use thiserror::Error;
use uuid::Uuid;

#[derive(Debug, Error)]
pub enum StorageError {
    #[error(transparent)]
    Sql(#[from] sqlx::Error),
    #[error(transparent)]
    Migration(#[from] sqlx::migrate::MigrateError),
    #[error(transparent)]
    Json(#[from] serde_json::Error),
    #[error(transparent)]
    Domain(#[from] DomainError),
    #[error("workspace not found")]
    WorkspaceNotFound,
    #[error("idempotency key was reused with a different request")]
    IdempotencyConflict,
}

#[derive(Clone)]
pub struct Storage {
    pool: SqlitePool,
}

impl Storage {
    pub async fn connect(database_url: &str) -> Result<Self, StorageError> {
        let options = SqliteConnectOptions::from_str(database_url)?
            .create_if_missing(true)
            .foreign_keys(true)
            .journal_mode(sqlx::sqlite::SqliteJournalMode::Wal)
            .busy_timeout(Duration::from_secs(5));
        // The control plane is the sole writer. One pooled connection makes command
        // serialization explicit while WAL still permits external read tooling.
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(options)
            .await?;
        sqlx::migrate!().run(&pool).await?;
        Ok(Self { pool })
    }

    pub fn pool(&self) -> &SqlitePool {
        &self.pool
    }

    pub async fn initialize_workspace(
        &self,
        workspace_id: &str,
        name: &str,
    ) -> Result<(), StorageError> {
        let now = Utc::now().to_rfc3339();
        let mut tx = self.pool.begin().await?;
        sqlx::query(
            "INSERT OR IGNORE INTO workspaces(id,name,created_at,updated_at) VALUES(?,?,?,?)",
        )
        .bind(workspace_id)
        .bind(name)
        .bind(&now)
        .bind(&now)
        .execute(&mut *tx)
        .await?;
        sqlx::query("INSERT OR IGNORE INTO fixture_state(workspace_id,value,revision,updated_at) VALUES(?,0,0,?)")
            .bind(workspace_id).bind(&now).execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(())
    }

    pub async fn increment_fixture(
        &self,
        command_name: &str,
        envelope: &CommandEnvelope,
        input: FixtureIncrement,
    ) -> Result<(CommandOutcome, Option<EventEnvelope>), StorageError> {
        let request_json = serde_json::to_string(envelope)?;
        let mut tx = self.pool.begin().await?;

        if let Some(row) = sqlx::query("SELECT command_name, request_json, outcome_json FROM commands WHERE actor_id=? AND idempotency_key=?")
            .bind(&envelope.actor.id).bind(&envelope.idempotency_key).fetch_optional(&mut *tx).await?
        {
            let original: CommandEnvelope =
                serde_json::from_str(row.get::<String, _>("request_json").as_str())?;
            // A transport retry can carry a fresh command ID and timestamp. The
            // idempotency key is reusable only for the same semantic intent.
            if row.get::<String, _>("command_name") != command_name
                || original.workspace_id != envelope.workspace_id
                || original.expected_revision != envelope.expected_revision
                || original.payload != envelope.payload
            {
                return Err(StorageError::IdempotencyConflict);
            }
            let outcome = serde_json::from_str(row.get::<String, _>("outcome_json").as_str())?;
            tx.commit().await?;
            return Ok((outcome, None));
        }

        let current = sqlx::query("SELECT value, revision FROM fixture_state WHERE workspace_id=?")
            .bind(&envelope.workspace_id)
            .fetch_optional(&mut *tx)
            .await?
            .ok_or(StorageError::WorkspaceNotFound)?;
        let next = FixtureState {
            value: current.get("value"),
            revision: current.get("revision"),
        }
        .increment(input.amount, envelope.expected_revision)?;

        let sequence: i64 = sqlx::query("UPDATE workspaces SET event_sequence=event_sequence+1, revision=revision+1, updated_at=? WHERE id=? RETURNING event_sequence")
            .bind(Utc::now().to_rfc3339()).bind(&envelope.workspace_id)
            .fetch_one(&mut *tx).await?.get("event_sequence");
        sqlx::query(
            "UPDATE fixture_state SET value=?, revision=?, updated_at=? WHERE workspace_id=?",
        )
        .bind(next.value)
        .bind(next.revision)
        .bind(Utc::now().to_rfc3339())
        .bind(&envelope.workspace_id)
        .execute(&mut *tx)
        .await?;

        let correlation_id = prefixed("cor");
        let now = Utc::now();
        let event = EventEnvelope {
            protocol_version: PROTOCOL_VERSION.into(),
            event_id: prefixed("evt"),
            sequence,
            event_type: "fixture.incremented".into(),
            occurred_at: now,
            recorded_at: now,
            workspace_id: envelope.workspace_id.clone(),
            project_id: None,
            correlation_id: correlation_id.clone(),
            causation_id: envelope.command_id.clone(),
            actor: envelope.actor.clone(),
            aggregate: AggregateRef {
                r#type: "fixture".into(),
                id: envelope.workspace_id.clone(),
                revision: next.revision,
            },
            data: json!({"amount": input.amount, "value": next.value}),
            redaction: "client_safe".into(),
        };
        insert_event(&mut tx, &event).await?;
        sqlx::query("INSERT INTO outbox(id,workspace_id,sequence,event_id) VALUES(?,?,?,?)")
            .bind(prefixed("out"))
            .bind(&envelope.workspace_id)
            .bind(sequence)
            .bind(&event.event_id)
            .execute(&mut *tx)
            .await?;

        let outcome = CommandOutcome {
            command_id: envelope.command_id.clone(),
            status: CommandStatus::Completed,
            operation_id: None,
            accepted_sequence: sequence,
            correlation_id: correlation_id.clone(),
            result: Some(json!({"value": next.value, "revision": next.revision})),
        };
        sqlx::query("INSERT INTO commands(id,workspace_id,actor_id,idempotency_key,command_name,request_json,status,outcome_json,correlation_id,created_at,completed_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
            .bind(&envelope.command_id).bind(&envelope.workspace_id).bind(&envelope.actor.id)
            .bind(&envelope.idempotency_key).bind(command_name).bind(request_json).bind("completed")
            .bind(serde_json::to_string(&outcome)?).bind(correlation_id).bind(now.to_rfc3339()).bind(now.to_rfc3339())
            .execute(&mut *tx).await?;
        tx.commit().await?;
        Ok((outcome, Some(event)))
    }

    pub async fn dashboard(
        &self,
        workspace_id: &str,
    ) -> Result<(DashboardProjection, i64), StorageError> {
        let row = sqlx::query("SELECT f.value, f.revision, w.event_sequence FROM fixture_state f JOIN workspaces w ON w.id=f.workspace_id WHERE f.workspace_id=?")
            .bind(workspace_id).fetch_optional(&self.pool).await?.ok_or(StorageError::WorkspaceNotFound)?;
        Ok((
            DashboardProjection {
                workspace_id: workspace_id.into(),
                fixture_value: row.get("value"),
                revision: row.get("revision"),
            },
            row.get("event_sequence"),
        ))
    }

    pub async fn events_after(
        &self,
        workspace_id: &str,
        after: i64,
        limit: i64,
    ) -> Result<Vec<EventEnvelope>, StorageError> {
        let rows = sqlx::query("SELECT * FROM events WHERE workspace_id=? AND sequence>? ORDER BY sequence ASC LIMIT ?")
            .bind(workspace_id).bind(after).bind(limit.clamp(1, 1000)).fetch_all(&self.pool).await?;
        rows.iter().map(event_from_row).collect()
    }

    pub async fn oldest_sequence(&self, workspace_id: &str) -> Result<Option<i64>, StorageError> {
        Ok(
            sqlx::query_scalar("SELECT MIN(sequence) FROM events WHERE workspace_id=?")
                .bind(workspace_id)
                .fetch_one(&self.pool)
                .await?,
        )
    }

    pub async fn unpublished_events(&self, limit: i64) -> Result<Vec<EventEnvelope>, StorageError> {
        let rows = sqlx::query("SELECT e.* FROM events e JOIN outbox o ON o.event_id=e.id WHERE o.published_at IS NULL ORDER BY e.recorded_at,e.sequence LIMIT ?")
            .bind(limit.clamp(1, 1000)).fetch_all(&self.pool).await?;
        rows.iter().map(event_from_row).collect()
    }

    pub async fn mark_published(&self, event_id: &str) -> Result<(), StorageError> {
        sqlx::query("UPDATE outbox SET published_at=? WHERE event_id=? AND published_at IS NULL")
            .bind(Utc::now().to_rfc3339())
            .bind(event_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    pub async fn database_ready(&self) -> bool {
        sqlx::query("SELECT 1").execute(&self.pool).await.is_ok()
    }
}

async fn insert_event(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    event: &EventEnvelope,
) -> Result<(), StorageError> {
    sqlx::query("INSERT INTO events(id,workspace_id,sequence,event_type,aggregate_type,aggregate_id,aggregate_revision,actor_json,causation_id,correlation_id,data_json,redaction_class,occurred_at,recorded_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(&event.event_id).bind(&event.workspace_id).bind(event.sequence).bind(&event.event_type)
        .bind(&event.aggregate.r#type).bind(&event.aggregate.id).bind(event.aggregate.revision)
        .bind(serde_json::to_string(&event.actor)?).bind(&event.causation_id).bind(&event.correlation_id)
        .bind(serde_json::to_string(&event.data)?).bind(&event.redaction)
        .bind(event.occurred_at.to_rfc3339()).bind(event.recorded_at.to_rfc3339())
        .execute(&mut **tx).await?;
    Ok(())
}

fn event_from_row(row: &SqliteRow) -> Result<EventEnvelope, StorageError> {
    Ok(EventEnvelope {
        protocol_version: PROTOCOL_VERSION.into(),
        event_id: row.get("id"),
        sequence: row.get("sequence"),
        event_type: row.get("event_type"),
        occurred_at: row.get::<String, _>("occurred_at").parse().map_err(|e| {
            serde_json::Error::io(std::io::Error::new(std::io::ErrorKind::InvalidData, e))
        })?,
        recorded_at: row.get::<String, _>("recorded_at").parse().map_err(|e| {
            serde_json::Error::io(std::io::Error::new(std::io::ErrorKind::InvalidData, e))
        })?,
        workspace_id: row.get("workspace_id"),
        project_id: None,
        correlation_id: row.get("correlation_id"),
        causation_id: row.get("causation_id"),
        actor: serde_json::from_str(row.get::<String, _>("actor_json").as_str())?,
        aggregate: AggregateRef {
            r#type: row.get("aggregate_type"),
            id: row.get("aggregate_id"),
            revision: row.get("aggregate_revision"),
        },
        data: serde_json::from_str(row.get::<String, _>("data_json").as_str())?,
        redaction: row.get("redaction_class"),
    })
}

fn prefixed(prefix: &str) -> String {
    format!("{prefix}_{}", Uuid::now_v7().simple())
}

#[cfg(test)]
mod tests {
    use super::*;
    use foundry_protocol::Actor;

    async fn store() -> Storage {
        let s = Storage::connect("sqlite::memory:").await.unwrap();
        s.initialize_workspace("wsp_test", "Test").await.unwrap();
        s
    }
    fn command(idempotency_key: &str) -> CommandEnvelope {
        CommandEnvelope {
            protocol_version: "1.0".into(),
            command_id: prefixed("cmd"),
            idempotency_key: idempotency_key.into(),
            actor: Actor {
                kind: "user".into(),
                id: "usr_owner".into(),
                session_id: None,
            },
            workspace_id: "wsp_test".into(),
            expected_revision: Some(0),
            sent_at: Utc::now(),
            payload: json!({"amount": 2}),
        }
    }

    #[tokio::test]
    async fn state_event_outbox_commit_together() {
        let s = store().await;
        let c = command("once");
        let (out, event) = s
            .increment_fixture("fixture.increment", &c, FixtureIncrement { amount: 2 })
            .await
            .unwrap();
        assert_eq!(out.accepted_sequence, 1);
        assert!(event.is_some());
        assert_eq!(s.dashboard("wsp_test").await.unwrap().0.fixture_value, 2);
        let counts: (i64, i64) =
            sqlx::query_as("SELECT (SELECT count(*) FROM events),(SELECT count(*) FROM outbox)")
                .fetch_one(s.pool())
                .await
                .unwrap();
        assert_eq!(counts, (1, 1));
    }
    #[tokio::test]
    async fn duplicate_returns_original_without_event() {
        let s = store().await;
        let c = command("once");
        let (first, _) = s
            .increment_fixture("fixture.increment", &c, FixtureIncrement { amount: 2 })
            .await
            .unwrap();
        let mut retry = command("once");
        retry.sent_at = c.sent_at + chrono::Duration::seconds(1);
        let (second, event) = s
            .increment_fixture("fixture.increment", &retry, FixtureIncrement { amount: 2 })
            .await
            .unwrap();
        assert_eq!(first, second);
        assert!(event.is_none());
        assert_eq!(s.events_after("wsp_test", 0, 10).await.unwrap().len(), 1);
    }
    #[tokio::test]
    async fn stale_revision_rolls_back_everything() {
        let s = store().await;
        let mut c = command("stale");
        c.expected_revision = Some(4);
        assert!(matches!(
            s.increment_fixture("fixture.increment", &c, FixtureIncrement { amount: 1 })
                .await,
            Err(StorageError::Domain(DomainError::RevisionConflict { .. }))
        ));
        assert!(s.events_after("wsp_test", 0, 10).await.unwrap().is_empty());
    }
}
