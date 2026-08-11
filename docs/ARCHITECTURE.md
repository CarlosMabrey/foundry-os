# Technical Architecture

## 1. Selected architecture

Foundry uses a standalone local control plane and thin clients.

- **Control plane:** Rust, Tokio, Axum, sqlx/SQLite, tracing.
- **Desktop:** Tauri 2 hosting the shared React application.
- **Web/mobile:** the same React application as an authenticated responsive PWA.
- **State:** TanStack Query for server projections; Zustand only for ephemeral UI state.
- **Transport:** loopback HTTP for snapshots/commands and WebSocket for subscriptions.
- **Processes:** native Windows process groups/Job Objects through a supervision abstraction.
- **Git:** explicit executable arguments; porcelain v2 and machine formats parsed behind `GitService`.
- **Graph:** tree-sitter + LSP + framework analyzers; SQLite canonical store and cached projections.

The Rust service is not embedded in the Tauri process. Desktop startup discovers, health-checks, or launches the per-user control plane; closing the window only disconnects the client.

## 2. Component topology

```mermaid
flowchart TD
  UI["React app: Desktop / PWA"] -->|HTTP + WebSocket| API["Protocol/API"]
  CLI["Foundry CLI"] -->|same protocol| API
  API --> AUTH["Auth + capability policy"]
  API --> DOMAIN["Command handlers + state machines"]
  DOMAIN --> DB["SQLite transaction + outbox"]
  DOMAIN --> GIT["Git/worktree service"]
  DOMAIN --> SUP["Agent supervisor"]
  DOMAIN --> RUN["Runtime manager"]
  DOMAIN --> GRAPH["Graph/index service"]
  DOMAIN --> CTX["Context compiler"]
  SUP --> ADAPT["Provider adapters"]
  ADAPT --> PROC["Claude / Codex / Gemini / OpenCode"]
  RUN --> APPS["Reality processes"]
  APPS --> GW["Authenticated preview gateway"]
  GRAPH --> ART["Artifact store"]
  DB --> PUB["Outbox publisher"]
  PUB --> UI
```

## 3. Service ownership

### API/Protocol host

Validates envelopes and schemas, authenticates actor/session, enforces origin and size limits, attaches correlation IDs, dispatches commands/queries, and multiplexes events. It contains no Git or provider behavior.

### Domain service

Owns task, reality, run, runtime, review, approval, and knowledge state machines. It validates expected revisions and constructs transaction/outbox writes. Domain code must not depend on Axum, SQL rows, provider JSON, or React types.

### Storage service

Owns migrations, repositories, transactions, optimistic revisions, outbox reads, checkpoints, and retention. SQLite is authoritative; clients are projections. Large immutable content is stored in a content-addressed artifact directory, with hashes and metadata in SQLite.

### Git/worktree service

Owns repository discovery, status, refs, commits, diffs, worktree paths, locks, merge preflight, and cleanup. It serializes mutating operations per repository. It never infers success from human-formatted Git output.

Worktree creation transaction choreography:

1. reserve reality ID/path/branch and acquire repository mutation lock;
2. persist `provisioning` state and outbox event;
3. execute `git worktree add` outside the DB transaction;
4. inspect actual path/ref/head;
5. persist `ready`, or `failed` plus cleanup-required evidence;
6. reconciliation completes or reverses partial resources after crash.

External effects cannot be atomically committed with SQLite, so every such operation is modeled as a resumable saga with desired/observed state and idempotent reconciliation.

### Supervisor

Owns process identities, attempt lifecycle, input queue, cancellation escalation, leases, heartbeats, output backpressure, adapter calls, and recovery. A process exit ends an attempt; it does not declare task verification or review success.

### Runtime manager

Detects runnable targets, resolves commands, allocates port leases, produces a redacted environment, supervises processes, polls health, and registers gateway routes. Drivers are project/runtime specific; gateway behavior is generic.

### Graph/index service

Consumes Git/filesystem checkpoints, produces deterministic observations, reconciles stable entity identity, and publishes graph revisions/deltas. LLM enrichers can only append claims with model/prompt/evidence/confidence metadata.

### Context compiler

Accepts task scope and budget; retrieves nearby graph entities, decisions, failures, components, patterns, and explicit attachments; ranks and truncates; writes immutable content and a manifest artifact. It resolves secret references to tool-side handles, never prompt text.

### Preview gateway

Maps stable scoped URLs to leased runtime ports, authenticates requests, rewrites headers/websocket upgrades, blocks forbidden destinations, and records access. Runtime drivers never create public tunnels.

## 4. Process model on Windows

```text
FoundryControlPlane.exe  (per-user, persistent)
  ├─ supervised provider process groups
  ├─ supervised runtime process groups
  └─ index workers

FoundryDesktop.exe       (zero or more windows; disposable)
Browser/PWA clients      (paired sessions)
```

Every child is placed in a Windows Job Object (or equivalent tested abstraction) with recorded PID, creation time, executable hash/path, parent identity, and run/runtime ID. Cancellation first requests graceful provider-specific stop, then sends interrupt, then terminates the job after timeout. PID alone is never trusted during recovery.

## 5. Concurrency and consistency

- Workspace event sequence is monotonic `u64` allocated transactionally.
- Aggregate rows carry integer `revision`; mutating commands include `expectedRevision` when user-visible conflicts are possible.
- One active writer lease per worktree. Read-only reviewers may run concurrently.
- Repository-mutating Git operations are serialized by repository ID.
- Multiple runtimes may read one reality; only one runtime instance per configured target/environment tuple may hold the stable route.
- At-least-once event delivery; client deduplicates by `eventId` and resumes after `sequence`.
- Commands are idempotent by `(actorId, idempotencyKey)` and return the original outcome.

## 6. Startup and reconciliation

At startup, before accepting mutable commands:

1. acquire the per-workspace control-plane lock;
2. migrate database and verify artifact root;
3. mark startup epoch;
4. inspect nonterminal sagas, process records, worktrees, refs, and port leases;
5. reattach only when identity is proven; otherwise mark orphaned and require safe cleanup/retry;
6. rebuild gateway routes for healthy runtimes;
7. drain transactional outbox;
8. expose `ready` with degraded subsystem details.

Reconciliation is idempotent and integration-tested at every external-effect boundary.

## 7. Configuration

Layer order: compiled safe defaults < user config < workspace config < project config < task/run override. Security policy can only narrow downward unless the owner explicitly elevates through a capability command.

Configuration is typed, versioned, validated, and surfaced in the UI. Commands, paths, ports, environments, health checks, provider profiles, test gates, and retention are data—not scattered constants.

## 8. Observability

Structured logs use `correlationId`, `commandId`, `taskId`, `runId`, `realityId`, and `runtimeId`. User-facing logs are redacted at ingestion. Raw provider streams, where retention is enabled, are encrypted artifacts with stricter access. Metrics cover queue time, command latency, process lifecycle, event lag, index duration, runtime health, token/cost estimates, and recovery outcomes.

## 9. Failure semantics

Every subsystem reports:

- desired state;
- observed state;
- last transition and reason code;
- retryability and next action;
- evidence/artifact references.

There is no generic “error” lifecycle state without a typed reason. UI labels provider unavailable, capability denied, process crashed, runtime unhealthy, verification failed, merge conflicted, index stale, and control plane disconnected distinctly.

## 10. Architecture acceptance gates

- A fake adapter run and fixture runtime continue while all UI clients are closed.
- Crash injection after each worktree/runtime/process saga step converges to one correct observed state.
- Two conflicting commands with one expected revision yield one success and one typed conflict.
- Replayed WebSocket events do not duplicate projection state.
- A provider schema change affects only its adapter and fixtures.
- No service imports a client view model or another service’s storage row.

## 11. Deferred extensions

Relay hosting, GPU graph renderer, embedding retrieval, full desktop-runtime preview streaming, and cloud execution are ports behind interfaces, not assumptions in core domain types.
