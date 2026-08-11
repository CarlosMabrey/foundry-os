# Foundry OS

Foundry OS is a Windows-first personal agentic software-development operating system. This repository is implementing the M0 vertical spine: a persistent Rust control plane, transactional SQLite event stream, typed protocol, Tauri/React shell, and a buildable Universe interface.

## Status

M0 vertical spine implemented and verified. It includes a loopback-only control plane, durable/idempotent command path, WebSocket replay, schema-generated TypeScript protocol package, Windows desktop shell, and the graph-first Universe demo projection. The product contracts and milestone DAG live in [`docs/README.md`](docs/README.md).

The Universe screen is deliberately labeled as a demo projection until the control plane exposes the full workspace graph projection. Consequential controls remain disabled in that state.

## Workspace

```text
apps/desktop        React/Vite UI and Tauri host
packages/protocol   generated/shared TypeScript wire types
packages/ui         design tokens and primitives
crates/protocol     Rust wire contracts
crates/domain       state machines and commands
crates/storage      SQLite migrations and repositories
crates/control-plane Axum composition root
schemas             canonical JSON Schemas
tests               cross-boundary fixtures
```

## Development

Prerequisites: Node.js 24+, Rust stable MSVC, Windows WebView2, and Microsoft C++ Build Tools for Tauri.

```powershell
npm install
npm run verify
```

Run the web shell:

```powershell
npm run dev
```

Run the control plane:

```powershell
cargo run -p foundry-control-plane
```

With the control plane running in one terminal, launch the native Tauri host from another:

```powershell
npm run dev:native
```
