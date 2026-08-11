# Contributing with Autonomous Coding Agents

## 1. Mission

This repository is designed for high-autonomy implementation, but autonomy is bounded by explicit contracts, isolated worktrees, evidence, and review. An agent’s job is to deliver a verified increment—not merely code that looks plausible.

## 2. Instruction precedence

1. Owner request and repository `AGENTS.md`.
2. `docs/README.md` invariants/forbidden shortcuts.
3. Protocol, data, adapter, and security contracts.
4. Product acceptance criteria.
5. Architecture/design/roadmap.
6. Local conventions discovered in code.

If a requested change conflicts with a higher rule, stop and report the conflict with a minimal compliant alternative. Do not silently reinterpret an invariant.

## 3. Required task packet

Every implementation task must state:

- objective and non-goals;
- owning subsystem and allowed paths;
- base commit and reality/worktree;
- relevant invariant/requirement IDs;
- interface/schema changes;
- acceptance tests and test command;
- capabilities/network/secrets allowed;
- dependencies and downstream consumers;
- unresolved decision, if any;
- definition of done.

If a task lacks one item, infer only when the docs make the answer deterministic; record the assumption in the task result.

## 4. Before editing

1. Read this file and relevant authority documents completely.
2. Inspect current status; preserve unrelated/owner changes.
3. Confirm worktree, base commit, scope, and ownership.
4. Find existing schemas/tests/types before inventing new ones.
5. Write or identify failing acceptance tests.
6. Identify external effects and recovery checkpoints.

No agent may create or switch an unmanaged worktree when operating under Foundry.

## 5. Implementation rules

- Make the smallest coherent contract-complete change.
- Keep domain logic independent of transports, providers, UI, and persistence rows.
- Generate protocol types; never duplicate wire interfaces manually.
- Represent state transitions explicitly and reject invalid transitions.
- Use typed errors with stable codes.
- For each external effect, persist desired state and implement idempotent reconciliation.
- Pass processes as executable + args; never interpolate shell commands.
- Store large output as artifacts, not event payloads.
- Redact before persistence.
- Update docs and golden fixtures in the same change as contracts.
- Build all UI states: loading, empty, disconnected, degraded, failed, stale, and success.
- Use fixture providers/repositories/runtimes for deterministic tests.

## 6. Ownership map

| Area | Owns | Must not own |
|---|---|---|
| `crates/domain` | state machines, policies, commands | SQL, Axum, provider JSON |
| `crates/storage` | migrations, repositories, transactions/outbox | product decisions, process launch |
| `crates/git-service` | Git/worktrees/merge observations | agent lifecycle, UI projections |
| `crates/supervisor` | processes, attempts, recovery | provider parsing details, verification success |
| `crates/adapters` | provider invocation/translation | tasks, worktrees, DB writes |
| `crates/runtime-manager` | runtime detection/process/health | remote auth, provider runs |
| `crates/graph-engine` | indexing/identity/deltas | generated merge approval |
| `crates/preview-gateway` | authenticated proxy routing | runtime command detection |
| `packages/app` | surfaces/view models/interactions | durable lifecycle truth |
| `packages/ui` | tokens/accessibility/primitives | domain fetching/business rules |

An agent editing across more than two ownership areas should split the work or justify a contract-spanning vertical slice.

## 7. Parallel-agent protocol

- Parallel tasks must have disjoint write ownership or land sequentially through contracts.
- Shared schema changes land before consumers; consumers pin the schema revision.
- Every agent uses a separate managed reality.
- Agents communicate outputs through commits/artifacts and task results, not shared uncommitted files.
- Integration is a dedicated task that reruns full affected gates.
- Competitive agents receive the same base, task packet, context policy, and acceptance tests.
- Reviewer agents are read-only by default and may not fix the code they review without a new task.

## 8. Test requirements by change

| Change | Minimum gates |
|---|---|
| Domain transition | unit tests for every allowed/denied transition and revision conflict |
| Protocol | schema validation, golden fixture, generated Rust/TS compile, compatibility diff |
| Migration | empty + previous fixture migration, constraints, backup/recovery test |
| External process/Git | integration fixture, timeout/cancel, crash/reconcile, Windows path cases |
| Adapter | full adapter conformance suite and transcript redaction |
| Graph | deterministic fixture, incremental/full equivalence, performance sample |
| UI | component tests, Playwright happy/error/disconnected, keyboard/a11y |
| Security boundary | negative/abuse tests and canary-secret scan |

Tests must assert evidence and state, not animation timing or arbitrary snapshots alone.

## 9. Completion report

An agent submits:

```text
Outcome:
Scope changed:
Contracts changed:
Invariant/requirement IDs satisfied:
Tests run and results:
Security/recovery checks:
Known limitations:
Artifacts/screenshots:
Commit:
```

Do not say “done” when tests were not run. State why and leave the task non-complete if a required gate is unavailable.

## 10. Review severity

- P0: data loss, secret exposure, remote code execution, default-branch corruption.
- P1: invariant breach, unauthorized capability, unrecoverable lifecycle, wrong merge.
- P2: contract mismatch, stale/false UI state, important acceptance failure.
- P3: contained quality/accessibility/performance issue.

Reviewers cite file/line, invariant or contract, reproducible consequence, and minimal fix direction. Style preferences not in `DESIGN.md` are not blocking findings.

## 11. Forbidden agent behavior

- modify owner’s unrelated dirty changes;
- bypass a failing test, lower a gate, or relabel fixtures as live;
- add credentials or print environment values;
- call provider/network services from unit tests;
- overwrite complete files with model output without diff/validation;
- auto-merge or auto-promote personal-library candidates;
- resolve an isolated product decision opportunistically;
- add a second source of truth for lifecycle state;
- optimize graph/UI spectacle before vertical-spine gates pass.

## 12. Definition of done

A change is done only when code, tests, generated types, migration/schema, documentation, security/recovery handling, and relevant UI states agree; the worktree is reviewable; and the acceptance criteria pass against the current HEAD.
