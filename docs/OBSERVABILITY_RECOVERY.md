# Observability and Recovery Specification

## 1. Goals

Foundry must explain what happened across commands, tasks, agents, Git, runtimes, graph indexing, verification, remote clients, and restarts without leaking secrets. Recovery converges desired and observed state after interruption.

## 2. Correlation model

Every operation carries:

```text
workspaceId, correlationId, causationId
commandId, operationId
projectId?, taskId?, realityId?
runId?, runtimeId?, verificationRunId?
```

IDs propagate through structured logs, durable events, artifacts, and process records. Provider-native IDs are metadata only.

## 3. Telemetry classes

- **Domain events:** durable user/product facts; authoritative history.
- **Audit events:** authentication, capability, merge/delete, remote device, secret-reference use.
- **Operational logs:** structured diagnostic records with bounded retention.
- **Process output:** append artifacts, not ordinary logs/events.
- **Metrics:** aggregate health/performance/cost with no source content.
- **Traces:** local correlation spans; optional export is off by default.

## 4. Log schema

Required: timestamp, level, subsystem, event name, message template, correlation IDs, safe fields, error code, retryability. Never log arbitrary request/provider objects, prompt bodies, environment blocks, raw paths outside approved redaction, tokens, or secret values.

Redaction happens at ingestion using structural field policy plus secret canaries/exact-value matcher. Redaction failure for sensitive source quarantines the record rather than persisting raw content.

## 5. Metrics

Initial metrics:

- command accept/complete latency and error codes;
- outbox/event subscriber lag;
- active/queued runs and runtimes;
- process spawn/cancel/crash/recovery;
- worktree saga duration/failure;
- runtime readiness/health;
- indexing queue/duration/coverage;
- verification duration/outcome;
- gateway request latency/error;
- provider usage actual/estimated with source stamp;
- DB size/WAL/checkpoint/artifact storage.

Metrics are viewable locally. External telemetry is opt-in and content-free.

## 6. Health model

`/health/live` indicates process event loop alive. `/health/ready` reports database, migrations, workspace lock, outbox, artifact root, supervisor, gateway, and reconciliation. Overall status: `ready`, `degraded`, or `not_ready`, with typed subsystem reasons. Degraded state does not hide available read-only history.

## 7. Recovery coordinator

Startup phases:

1. acquire workspace instance lock;
2. validate configuration/schema/artifact store;
3. start structured logging and startup epoch;
4. load nonterminal operations/aggregates;
5. reconcile worktrees and Git refs;
6. reconcile processes using PID + creation time + executable identity + job identity;
7. reattach/mark agent runs and runtimes;
8. rebuild port/gateway routes;
9. resume/cancel index and verification jobs according to checkpoint support;
10. drain outbox;
11. expose readiness and a recovery report.

Mutable commands for an aggregate remain blocked while it is reconciling; unrelated aggregates continue.

## 8. Recovery outcomes

Each resource becomes `confirmed_active`, `confirmed_terminal`, `resumable`, `cleanup_required`, `ambiguous`, or `lost`. Ambiguous identity is never adopted, signaled, or killed automatically. Owner UI shows evidence and safe actions.

## 9. Backups and integrity

SQLite online backup API creates versioned local backups with schema/app version and artifact manifest. Restore runs offline after integrity/hash checks and never overwrites the only current copy. Artifact garbage collection is mark-and-sweep from DB references with quarantine before deletion.

Integrity failure enters safe mode: no provider/runtime/Git mutation or remote access; read/export/diagnostics remain.

## 10. Diagnostics bundle

Owner may create a redacted bundle containing versions, safe configuration summary, subsystem health, recent error codes/log templates, migration state, operation/recovery summaries, and explicitly selected artifacts. A preview manifest lists included fields before export. Secrets, prompts, source files, diffs, and raw transcripts are excluded by default.

## 11. Fault-injection matrix

Tests interrupt after each external-effect step for worktree creation/merge/archive, provider spawn/input/cancel, runtime spawn/route/stop, artifact write, screenshot, migration, and outbox publication. Restart must converge without duplicate effects, false success, unrelated process termination, or lost acknowledged intent.

## 12. Acceptance gates

- Correlation search reconstructs fixture task from command through merge.
- Canary secrets are absent from logs, events, metrics, diagnostics, and crash output.
- Control-plane kill at every saga checkpoint converges correctly.
- Event/outbox replay creates no duplicate projection effects.
- Ambiguous PID fixture remains untouched and clearly surfaced.
- DB corruption/scheme mismatch activates safe mode.
- Backup/restore preserves event sequence, artifacts, and graph/review references.
