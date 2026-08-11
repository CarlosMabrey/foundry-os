# Roadmap and Milestone DAG

## 1. Delivery strategy

Build a verified vertical spine before advanced intelligence. Each milestone ends in a runnable, testable product increment. A milestone is complete only when its exit gate passes on Windows and documentation/contracts match implementation.

## Specification ownership by milestone

| Milestone | Primary implementation authorities |
|---|---|
| M0 | `ARCHITECTURE.md`, `PROTOCOL.md`, `DATA_MODEL.md`, `OBSERVABILITY_RECOVERY.md` |
| M1 | `WORKTREE_REALITY.md`, `CONFIGURATION.md`, `SECURITY.md` |
| M2 | `AGENT_ADAPTER.md`, `CONTEXT_MEMORY.md` (manifest v1), `CONTRIBUTING_AGENTS.md` |
| M3 | `RUNTIME_PREVIEW.md`, `UI_IMPLEMENTATION.md` |
| M4 | `GRAPH_MODEL.md`, `visual/02-universe.md` |
| M5 | `VERIFICATION_REVIEW.md`, `visual/03-build.md`, `visual/04-realities.md` |
| M6 | `REMOTE_MOBILE.md`, `visual/07-mobile.md` |
| M7 | `CONTEXT_MEMORY.md`, `visual/06-memory.md` |
| M8 | all authorities plus `TRACEABILITY.md` and the product-wide acceptance suite |

```mermaid
flowchart LR
  M0["M0 Foundation"] --> M1["M1 Local spine"]
  M1 --> M2["M2 Agent execution"]
  M1 --> M3["M3 Runtime + preview"]
  M2 --> M4["M4 Graph + semantic diff"]
  M3 --> M4
  M2 --> M5["M5 Orchestration + review"]
  M4 --> M5
  M3 --> M6["M6 Mobile remote"]
  M5 --> M6
  M4 --> M7["M7 Memory + personal libraries"]
  M5 --> M7
  M6 --> M8["M8 v1 hardening"]
  M7 --> M8
```

## 2. M0 — Foundation and executable contracts

Deliver:

- target monorepo and CI;
- Rust control-plane health endpoint and React/Tauri attach shell;
- protocol schema generation for Rust/TypeScript;
- SQLite migration framework, event/outbox, artifact store;
- domain ID/error/state-machine primitives;
- fixture adapter/runtime/repository packages;
- design-token foundation and global shell skeleton.

Exit gate:

- desktop attaches to independently running control plane;
- one idempotent fixture command commits state + event atomically and replays over WebSocket;
- migration/contract/security baseline tests pass;
- closing UI leaves control plane running.

Forbidden in M0: real provider integration, graph spectacle, remote access, direct Tauri domain calls.

## 3. M1 — Projects, Git, and managed realities

Depends on M0.

Deliver:

- repository register/detect/configure;
- Windows path normalization and Git capability checks;
- worktree/reality saga, leases, reconciliation, archive;
- task CRUD and basic dashboard/Realities view;
- safe control-plane startup/locking.

Exit gate:

- temporary repositories pass create/crash/reconcile/archive tests;
- source repo/default branch remain untouched by failed runs;
- dirty/conflicted worktrees are represented honestly;
- two concurrent writer acquisitions produce exactly one lease.

## 4. M2 — Provider-neutral agent execution

Depends on M1.

Deliver:

- supervisor and Windows Job Object integration;
- `FixtureAdapter`, then Codex and Claude Code adapters;
- context manifest v1 (explicit attachments + deterministic graphless repo facts);
- normalized messages/events, input requests, cancellation, usage;
- capability lease UI and audit;
- Build view for one run per reality.

Exit gate:

- conformance suite passes for fixture and two real adapters where installed;
- active fixture run survives UI restart and control-plane recovery scenarios;
- provider output cannot mutate outside managed reality in test policy harness;
- “completed” remains distinct from verified.

Gemini/OpenCode/Generic follow through the same contract; they do not block M2 if the first two prove portability.

## 5. M3 — Live runtimes and preview gateway

Depends on M1; can run parallel with M2.

Deliver:

- runtime detection/configuration and port leases;
- Vite/Next/Node/Python/FastAPI fixture drivers;
- process logs/health/recovery;
- authenticated separate-origin gateway with websocket support;
- desktop preview and Canvas foundation;
- screenshot capture for web runtimes.

Exit gate:

- two realities run same app without collision;
- only gateway routes are reachable through Foundry clients;
- runtime crash/restart/reconcile behavior is deterministic;
- SSRF/origin/cookie-isolation tests pass.

## 6. M4 — Code graph, temporal overlays, semantic diff

Depends on M2 and M3.

Deliver:

- inventory/Git/tree-sitter pipeline for TypeScript/JavaScript and one Python fixture;
- LSP/framework enrichment;
- stable identity and graph revisions;
- base/reality overlays and temporal checkpoints;
- Universe architecture projection and accessible list view;
- deterministic semantic diff, evidence links, optional provider summarizer behind feature flag.

Exit gate:

- identity/overlay equivalence/analyzer-change tests pass;
- graph performance budgets pass on synthetic fixtures;
- semantic claims link to evidence;
- time scrub aligns commit, graph, task, and screenshot evidence.

## 7. M5 — Verification, review, and multi-agent orchestration

Depends on M2 and M4.

Deliver:

- configured test/lint/typecheck/build gates bound to HEAD;
- review findings and approval state machines;
- cooperative task DAG and competitive reality forking;
- comparison UI and integration task flow;
- independent reviewer adapters/policies;
- guarded merge saga.

Exit gate:

- stale gates always block merge;
- three candidate fixtures compare from same base;
- parent capability cannot be amplified by children;
- conflict and revision-request flows retain all evidence;
- merge updates intended ref exactly once under command replay.

## 8. M6 — Mobile remote control

Depends on M3 and M5.

Deliver:

- responsive PWA routes for Projects, Agents, Reviews, Preview, Chat;
- device pairing/revocation and scoped sessions;
- explicit LAN mode;
- review notification abstraction;
- preview annotations and voice-command proposal UX;
- vendor-neutral relay interface and threat-reviewed implementation decision.

Exit gate:

- full J-04 journey passes at mobile viewport;
- revoked device loses access immediately;
- phone cannot invoke forbidden shell/secret/deploy operations;
- remote preview isolation and security release gate pass before any relay release.

## 9. M7 — Persistent context and personal intelligence

Depends on M4 and M5.

Deliver:

- knowledge/provenance/staleness model;
- context compiler ranking/budget/debugger;
- component lineage/candidate mining;
- skill forge with execution validation;
- architecture patterns and editable taste memory;
- owner-approved promotion flows;
- Idea Lab specification spike only after core promotion model is proven.

Exit gate:

- context manifests reproduce exact supplied content;
- stale/superseded knowledge is not presented as current;
- no library item self-promotes;
- deleting/correcting taste affects subsequent retrieval;
- retrieval quality evaluated against checked-in task fixtures.

## 10. M8 — v1 hardening and packaging

Depends on M6 and M7.

Deliver:

- signed Windows installer/update path;
- startup registration, backup/restore/export, safe mode;
- performance and long-run soak tests;
- accessibility and high-contrast polish;
- support diagnostics with redaction;
- complete onboarding and recovery UX;
- security review and SBOM/license audit.

Exit gate:

- product-wide acceptance suite in `PRODUCT.md` passes;
- 24-hour mixed-run soak meets leak/event-lag targets;
- upgrade from previous fixture DB preserves history;
- fresh Windows user can install, register fixture repo, execute, preview, verify, review, and uninstall without residue beyond documented data choice.

## 11. Parallel work lanes

Within milestones, autonomous agents may work in parallel only along owned boundaries:

- protocol/schema + generated clients;
- domain/storage;
- Git/supervision/runtime adapters;
- graph/index;
- UI/design system/product surfaces;
- test/security harness.

Cross-lane contracts must land first. Integration occurs through a dedicated reality and full gates, not shared dirty worktrees.

## 12. Deferred beyond v1

- public cloud relay at scale;
- macOS/Linux parity;
- deployment automation;
- third-party plugin marketplace;
- collaborative/multi-user workspaces;
- autonomous recurring schedules;
- GPU universe for extremely large graphs;
- direct visual DOM manipulation;
- Idea Lab persona marketplace;
- model-driven automatic taste/component/skill promotion.

## 13. Stop conditions

Do not advance a dependent milestone when:

- an invariant is knowingly violated;
- recovery tests are missing for a newly introduced external effect;
- provider-specific fields leak into core domain/protocol;
- remote access precedes preview/auth threat gates;
- visual UI implies state not backed by durable events;
- a milestone demo requires real credentials instead of fixtures.
