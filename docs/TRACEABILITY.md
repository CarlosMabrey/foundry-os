# Requirements Traceability

This matrix connects the foundational invariants to implementation authority, milestone, and mandatory evidence. It is the seed for machine-readable acceptance tracking.

| Invariant | Primary authority | First enforced | Mandatory evidence |
|---|---|---|---|
| INV-001 control-plane writer | `ARCHITECTURE.md`, `PROTOCOL.md` | M0 | dependency-boundary test; no client/adapter DB access |
| INV-002 task/run/reality binding | `WORKTREE_REALITY.md`, `DATA_MODEL.md` | M1–M2 | FK/state tests and read-only exception test |
| INV-003 managed worktrees | `WORKTREE_REALITY.md` | M1 | create/crash/reconcile/archive fixtures |
| INV-004 adapter normalization | `AGENT_ADAPTER.md` | M2 | adapter conformance/golden transcripts |
| INV-005 auditable idempotent commands | `PROTOCOL.md`, `DATA_MODEL.md` | M0 | replay, outbox, audit tests |
| INV-006 evidence before LLM | `GRAPH_MODEL.md`, `VERIFICATION_REVIEW.md` | M4 | claim/evidence fixtures; deterministic reproduction |
| INV-007 UI-independent execution | `ARCHITECTURE.md`, `OBSERVABILITY_RECOVERY.md` | M0–M3 | close/reopen and restart recovery tests |
| INV-008 gateway-only preview | `RUNTIME_PREVIEW.md`, `SECURITY.md` | M3 | SSRF/origin/direct-port negative tests |
| INV-009 fresh verification | `VERIFICATION_REVIEW.md` | M5 | HEAD/config/lockfile invalidation tests |
| INV-010 opaque secrets | `SECURITY.md`, `CONFIGURATION.md` | M0–M2 | canary scan across persistence/client/diagnostics |
| INV-011 monotonic atomic events | `DATA_MODEL.md`, `PROTOCOL.md` | M0 | concurrent sequence and state/outbox tests |
| INV-012 expiring capabilities | `SECURITY.md` | M2 | denial/expiry/revocation/delegation tests |
| INV-013 protected default branch | `WORKTREE_REALITY.md` | M1/M5 | source-checkout preservation and merge CAS tests |
| INV-014 inspectable context | `CONTEXT_MEMORY.md` | M2/M7 | manifest byte reproduction and exclusion tests |
| INV-015 mobile control scope | `REMOTE_MOBILE.md` | M6 | crafted forbidden-command and phone journey tests |

## Product journey ownership

| Journey | Specifications | Milestone gate |
|---|---|---|
| First repo to live reality | Product, Worktree, Agent Adapter, Runtime | M1–M3 vertical spine |
| Competitive fork | Worktree, Verification/Review, Realities visual | M5 |
| Cooperative task DAG | Product, Protocol, Verification/Review, Build visual | M5 |
| Phone review | Remote/Mobile, Security, Runtime/Preview | M6 security gate |
| Temporal graph review | Graph, Universe visual, UI Implementation | M4 |
| Reuse flywheel | Context/Memory, Memory visual | M7 |

## Contract-change checklist

Any change to a command, state, invariant, or acceptance condition must update:

1. authoritative Markdown spec;
2. JSON Schema/generated types where implemented;
3. golden fixture;
4. unit/integration/E2E test mapping;
5. this traceability matrix if ownership or milestone changes;
6. decision register/ADR when architectural.
