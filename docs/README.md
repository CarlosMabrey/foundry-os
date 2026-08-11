# Foundry OS Documentation

Status: implementation baseline v0.2  
Audience: autonomous coding agents, maintainers, reviewers, and the product owner  
Scope: personal, Windows-first agentic software-development operating system

Foundry OS is a local-first control plane that turns repositories, managed Git worktrees, agent sessions, running applications, code graphs, tests, artifacts, and decisions into one observable software universe. The control plane—not Claude Code, Codex, Gemini, OpenCode, or any other provider—owns durable state and lifecycle.

This directory is the source of truth for implementation. When documents conflict, precedence is:

1. Explicit invariants and forbidden shortcuts in this index.
2. Interface and subsystem contracts in `PROTOCOL.md`, `DATA_MODEL.md`, `AGENT_ADAPTER.md`, `WORKTREE_REALITY.md`, `RUNTIME_PREVIEW.md`, `CONFIGURATION.md`, `CONTEXT_MEMORY.md`, `VERIFICATION_REVIEW.md`, `OBSERVABILITY_RECOVERY.md`, and `REMOTE_MOBILE.md`.
3. Security constraints in `SECURITY.md`.
4. Product behavior in `PRODUCT.md`.
5. Architecture, UI implementation, and design guidance.
6. Roadmap sequencing.

An implementation may refine internals without changing externally observable contracts. Contract changes require an ADR and coordinated documentation update.

## Document map

| Document | Authority |
|---|---|
| [PRODUCT.md](PRODUCT.md) | Users, jobs, product surfaces, scope, acceptance criteria |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System topology, service ownership, failure boundaries |
| [DESIGN.md](DESIGN.md) | Spatial UX, glass material system, interaction and accessibility rules |
| [PROTOCOL.md](PROTOCOL.md) | Client/control-plane command, query, event, streaming, and versioning contracts |
| [DATA_MODEL.md](DATA_MODEL.md) | SQLite entities, state machines, constraints, retention, migrations |
| [AGENT_ADAPTER.md](AGENT_ADAPTER.md) | Provider-neutral adapter interface and process supervision |
| [GRAPH_MODEL.md](GRAPH_MODEL.md) | Code/architecture graph, indexing, overlays, temporal semantic diffs |
| [SECURITY.md](SECURITY.md) | Trust model, capabilities, secrets, remote access, audit controls |
| [ROADMAP.md](ROADMAP.md) | Milestone DAG, exit gates, and deferred scope |
| [CONTRIBUTING_AGENTS.md](CONTRIBUTING_AGENTS.md) | Rules for autonomous implementation and review |
| [WORKTREE_REALITY.md](WORKTREE_REALITY.md) | Managed worktree lifecycle, leases, merge, archive, reconciliation |
| [RUNTIME_PREVIEW.md](RUNTIME_PREVIEW.md) | Runtime detection, supervision, ports, health, gateway, screenshots |
| [CONFIGURATION.md](CONFIGURATION.md) | Layered configuration, profiles, validation, invalidation |
| [CONTEXT_MEMORY.md](CONTEXT_MEMORY.md) | Knowledge provenance, context compiler/debugger, personal libraries |
| [VERIFICATION_REVIEW.md](VERIFICATION_REVIEW.md) | Check DAG, freshness, findings, approval, merge readiness |
| [OBSERVABILITY_RECOVERY.md](OBSERVABILITY_RECOVERY.md) | Logs, metrics, health, reconciliation, backup, diagnostics |
| [REMOTE_MOBILE.md](REMOTE_MOBILE.md) | Pairing, transport, mobile capabilities, preview, voice, offline |
| [UI_IMPLEMENTATION.md](UI_IMPLEMENTATION.md) | React architecture, shell/grid, state, graph, events, accessibility |
| [DECISIONS.md](DECISIONS.md) | Resolved architecture baseline and isolated open decisions |
| [TRACEABILITY.md](TRACEABILITY.md) | Invariant/journey-to-spec and test-gate mapping |
| [REUSE_AUDIT.md](REUSE_AUDIT.md) | Reuse/adapt/discard audit of `C:\Users\carlo\agentic-os-react` |
| [visual/README.md](visual/README.md) | Reserved structure for iterative visual mockup specifications |

## Non-negotiable invariants

Identifiers below are stable references for issues, tests, and reviews.

| ID | Invariant |
|---|---|
| INV-001 | The control plane is the only writer of Foundry domain state. Clients and provider processes never write the database directly. |
| INV-002 | Every mutable coding run belongs to exactly one `Task`, one `AgentRun`, and one managed `WorktreeReality`. Read-only analysis runs may omit a worktree only when their capability lease forbids writes. |
| INV-003 | Foundry creates, registers, locks, and removes every managed worktree. Agents may not create unmanaged worktrees. |
| INV-004 | Provider-specific output never crosses the adapter boundary. It is converted to normalized events or stored as an opaque artifact. |
| INV-005 | Every accepted command has an idempotency key, actor, capability decision, and durable audit event before irreversible side effects are reported as complete. |
| INV-006 | Git/AST/graph/test evidence precedes LLM interpretation. LLM output may enrich evidence but never replace it. |
| INV-007 | The desktop UI can close without terminating active agents, runtimes, indexing, or queued work. |
| INV-008 | A runtime is reachable only through the authenticated preview gateway; arbitrary local ports are never exposed to remote clients. |
| INV-009 | No merge is offered as ready until configured verification gates have produced fresh results for the current worktree head. |
| INV-010 | Secrets are referenced by opaque IDs, never stored in prompts, events, logs, SQLite rows, Git, or client state. |
| INV-011 | Event order is monotonic per workspace. Durable state changes and their corresponding outbox events commit atomically. |
| INV-012 | Destructive or externally consequential capabilities are denied by default and require an explicit, expiring lease. |
| INV-013 | Main/default branches are never direct agent write targets. Integration occurs through reviewed commits from a reality. |
| INV-014 | Context supplied to an agent is versioned, attributable, bounded, and inspectable after the run. |
| INV-015 | Mobile is a control/review surface, not an unrestricted remote shell. |

## Ownership boundaries

```text
Desktop / Web / Mobile / CLI
        commands + queries + event subscription
                         |
                 Foundry Protocol
                         |
                 Local Control Plane
      +-----------+------+---------+-----------+
      |           |                |           |
  Domain DB   Supervisors     Index/Graph   Gateway
                  |                |           |
          provider adapters     Git/LSP      runtimes
                  |
       Claude/Codex/Gemini/etc.
```

- Clients own rendering, local interaction state, optimistic intent, and cached projections. They do not own lifecycle truth.
- The control plane owns commands, authorization, transactions, scheduling, state machines, ports, worktrees, processes, and audit history.
- Adapters own provider discovery, invocation, parsing, and normalized control. They do not own tasks, permissions, worktrees, or durable history.
- Indexers own deterministic observations. The graph service owns identity reconciliation and temporal projections.
- Runtime drivers own framework detection and process health. The gateway owns all preview access.

## Repository target shape

```text
foundry-os/
  apps/
    desktop/              # Tauri 2 shell + React host
    web/                  # responsive PWA; shared UI routes
    cli/                  # scriptable Foundry client
  packages/
    ui/                   # tokens and accessible primitives
    app/                  # product surfaces and view models
    protocol/             # generated TypeScript protocol types
    test-fixtures/
  crates/
    control-plane/        # Axum host and composition root
    domain/               # state machines and commands
    storage/              # SQLite/sqlx and migrations
    git-service/
    supervisor/
    adapters/
    runtime-manager/
    graph-engine/
    preview-gateway/
    security/
    protocol/             # Rust wire types; schema source
  schemas/                # versioned JSON Schemas / fixtures
  docs/                   # this package
  tests/
    contract/
    integration/
    e2e/
```

The control plane is a standalone Rust executable. Tauri starts or attaches to it but does not contain its lifecycle. React, TypeScript, Vite, TanStack Query, Zustand, Motion, Monaco, and a custom design system form the client stack. SQLite runs in WAL mode. Graph rendering begins with Cytoscape for product graphs and may add GPU rendering only after measured limits.

## Definition of implementation-ready

Milestone work is ready only when:

- every affected command and event has a schema and example;
- ownership and failure behavior are stated;
- state transitions reject invalid moves;
- acceptance criteria map to automated tests;
- security capabilities are explicit;
- fixture providers allow tests without paid services or credentials;
- UI states include loading, empty, degraded, disconnected, error, and recovery;
- documentation changes ship with contract changes.

## Global forbidden shortcuts

- No UI-only mock may masquerade as durable state.
- No provider CLI may be called directly from React/Tauri commands.
- No shell-string concatenation for Git, process, or adapter invocation.
- No direct edits to the default branch by agents.
- No `SELECT *` protocol payloads or leaking storage rows as API objects.
- No LLM-generated patch may be written before capability checks, isolated worktree creation, validation, and audit.
- No hardcoded ports, provider models, prices, repository roots, secrets, or remote URLs.
- No remote wildcard CORS, unauthenticated LAN bind, or public preview tunnel.
- No graph whose only source is embeddings or LLM inference.
- No success state derived merely from process exit code; verification is separate.

## Global test gates

Every merge to the default branch must pass:

1. Formatting, lint, Rust/TypeScript type checks, and dependency policy.
2. Unit tests for state machines and parsers.
3. Protocol schema compatibility and golden fixtures.
4. SQLite migration up/down-on-copy and invariant tests.
5. Integration tests using temporary repositories, worktrees, ports, and fake adapters.
6. Security tests for traversal, capability denial, secret redaction, CSRF/origin, and gateway isolation.
7. Playwright desktop-width and mobile-width critical journeys.
8. Accessibility scan plus keyboard-only critical journeys.
9. Recovery tests that kill and restart the UI, control plane, runtime, and agent fixture at defined checkpoints.

## Isolated unresolved decisions

These do not block M0-M3 unless stated. They must not be silently decided inside feature code.

| ID | Decision | Default until resolved | Resolve by |
|---|---|---|---|
| DEC-001 | Product name/trademark | Use “Foundry OS” as a working name | Before public packaging |
| DEC-002 | Remote transport | Same-device + explicitly enabled LAN; relay interface stub only | M6 |
| DEC-003 | Graph renderer beyond 10k visible nodes | Cytoscape with aggregation | Performance evidence in M4 |
| DEC-004 | Embedding provider/model | Disabled; deterministic text/graph retrieval first | M7 |
| DEC-005 | License/provenance of audited prototype | Treat as reference-only; copy no code | Before reuse |
| DEC-006 | CRDT/collaboration | Single-owner optimistic concurrency | Post-v1 |
| DEC-007 | Windows service installation | Per-user background process with startup registration | M1 packaging spike |
| DEC-008 | Relay hosting vendor | Vendor-neutral interface | M6 security review |
| DEC-009 | Default merge strategy | `no-ff` candidate; configurable per project | M1 Git UX test |
| DEC-010 | Local model support | Normal provider-adapter path | After M2 adapter spine |

`DECISIONS.md` is the detailed register for these entries and all resolved architecture decisions.

## First build commandment

Implement the vertical spine before the spectacle: register a repository, create a managed reality, start a fake agent through the adapter contract, stream normalized events, start a detected runtime, open it through the gateway, verify it, survive UI restart, and clean it up safely. Graph beauty, orchestration depth, memory, component mining, and taste learning build on that proven spine.
