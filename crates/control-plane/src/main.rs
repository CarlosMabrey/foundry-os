use anyhow::Context;
use foundry_control_plane::{AppState, app};
use foundry_storage::Storage;
use std::{
    env,
    net::{IpAddr, Ipv4Addr, SocketAddr},
};
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| EnvFilter::new("foundry_control_plane=info,tower_http=info")),
        )
        .init();
    let database_url =
        env::var("FOUNDRY_DATABASE_URL").unwrap_or_else(|_| "sqlite://foundry.db".into());
    let workspace_id = env::var("FOUNDRY_WORKSPACE_ID").unwrap_or_else(|_| "wsp_local".into());
    let port: u16 = env::var("FOUNDRY_PORT")
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(37921);
    let storage = Storage::connect(&database_url)
        .await
        .context("open Foundry database")?;
    storage
        .initialize_workspace(&workspace_id, "Personal workspace")
        .await
        .context("initialize workspace")?;
    let state = AppState::new(storage, workspace_id);
    let drained = state
        .drain_outbox()
        .await
        .context("drain transactional outbox")?;
    tracing::info!(drained, "startup reconciliation complete");
    let address = SocketAddr::new(IpAddr::V4(Ipv4Addr::LOCALHOST), port);
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .context("bind loopback listener")?;
    tracing::info!(%address, "Foundry control plane ready");
    axum::serve(listener, app(state))
        .await
        .context("serve control plane")
}
