# Architecture Decision Register

This register prevents autonomous implementers from reopening foundational choices inside feature work. A changed decision requires an ADR describing context, alternatives, migration, and affected contracts.

## Resolved baseline decisions

| ID | Decision | Rationale | Revisit trigger |
|---|---|---|---|
| ADR-001 | Tauri 2 + React/TypeScript/Vite desktop | Windows-native shell with mature spatial UI ecosystem and lower overhead than Electron | Blocking compatibility/performance evidence |
| ADR-002 | Standalone Rust control plane | UI-independent process/Git/runtime supervision, Windows integration, durable recovery | Proven delivery blocker with equivalent lifecycle guarantees |
| ADR-003 | SQLite WAL + artifact store | Local-first simplicity, transactional domain/outbox, portable backup | Measured single-user scale limit |
| ADR-004 | HTTP commands/queries + WebSocket events | Simple typed client boundary with resumable real-time state | Transport fails security/performance gates |
| ADR-005 | Foundry-managed Git worktrees | Native Git isolation and explicit alternate realities | Required SCM lacks worktree semantics; add driver, do not weaken Git implementation |
| ADR-006 | Thin provider adapters | Providers remain replaceable and cannot own project state | Never; foundational product rule |
| ADR-007 | Deterministic indexing before LLM enrichment | Evidence, reproducibility, cost, and trust | Never; enrichers may improve but not replace |
| ADR-008 | Cytoscape-first graph rendering | Compound/directed graph support and practical delivery; GPU deferred | M4 profiling misses budgets after aggregation/worker work |
| ADR-009 | Responsive PWA mobile client | Shared protocol/UI capabilities; phone is control/review, not IDE | Native-only capability becomes essential |
| ADR-010 | Windows Credential Manager/DPAPI secret broker | Local OS-backed secret storage and opaque references | Cross-platform phase requires abstract provider |
| ADR-011 | Master dark Mica shell | Buildable, accessible calm-power identity; restrained spatial effects | Owner visual iteration accepts replacement |
| ADR-012 | Graph/text retrieval before embeddings | Inspectable deterministic initial context compiler | DEC-004 evaluation demonstrates material quality gain |
| ADR-013 | At-least-once event delivery with sequence replay | Durable local event history and simple recovery | Evidence demands more complex semantics |
| ADR-014 | Single writer lease per reality | Prevent nondeterministic file mutation; parallelism uses realities | Never for mutable work; future collaborative model must be separate |

## Unresolved decisions

| ID | Decision | Default | Owner/milestone |
|---|---|---|---|
| DEC-001 | Final product name/trademark | Foundry OS working name | Owner before public packaging |
| DEC-002 | Remote relay transport/vendor | Explicit LAN; relay interface only | Security review in M6 |
| DEC-003 | Renderer beyond 10k visible elements | Cytoscape aggregation | Profiling in M4 |
| DEC-004 | Embedding provider/model | Disabled | Retrieval evaluation in M7 |
| DEC-005 | Prototype license/provenance | Reference-only, copy no code | Owner before any reuse |
| DEC-006 | Collaboration/CRDT | Single owner/optimistic concurrency | Post-v1 |
| DEC-007 | Windows background registration | Per-user startup process | Packaging spike M1/M8 |
| DEC-008 | Public relay hosting vendor | Vendor-neutral interface | M6 |
| DEC-009 | Default merge strategy | `no-ff` candidate; project configurable | Git UX test in M1 |
| DEC-010 | Local model support | Normal adapter interface, not special core path | Provider phase after M2 |

## Decision procedure

1. Create `docs/adr/NNNN-title.md` from the repository template.
2. State exact contract/invariant pressure and measured evidence.
3. Compare at least status quo and one alternative.
4. Define migration/rollback and security impact.
5. Update this register and every affected schema/spec/test fixture in one change.

An agent may research or prototype an unresolved decision behind a feature flag. It may not mark the decision resolved or make the experimental path the default without owner approval.
