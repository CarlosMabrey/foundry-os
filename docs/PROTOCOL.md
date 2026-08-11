# Foundry Protocol

## 1. Goals

The protocol is the sole client boundary to the control plane. It supports commands, queries, events, resumable streams, optimistic concurrency, idempotency, typed errors, and generated Rust/TypeScript types.

Transport v1:

- `POST /v1/commands/{name}` for mutations;
- `GET|POST /v1/queries/{name}` for snapshots/searches;
- `GET /v1/events` WebSocket upgrade for subscriptions;
- `GET /v1/artifacts/{id}` for authorized immutable content/ranges;
- `/preview/{projectId}/{realityId}/{runtimeId}/...` for gateway traffic.

Schemas in `schemas/protocol/v1/` are authoritative. Type generation is one-way from schemas; handwritten duplicates are forbidden.

## 2. Envelope contracts

### Command request

```json
{
  "protocolVersion": "1.0",
  "commandId": "cmd_01J...",
  "idempotencyKey": "desktop-01J...",
  "actor": { "type": "user", "id": "usr_owner", "sessionId": "ses_01J..." },
  "workspaceId": "wsp_01J...",
  "expectedRevision": 7,
  "sentAt": "2026-08-11T18:00:00Z",
  "payload": {}
}
```

### Command accepted/completed

Side effects normally return `202`:

```json
{
  "commandId": "cmd_01J...",
  "status": "accepted",
  "operationId": "op_01J...",
  "acceptedSequence": 1204,
  "correlationId": "cor_01J..."
}
```

Small atomic commands may return `200` with `status: "completed"` and a typed `result`. Acceptance means validation, authorization, idempotency reservation, and durable intent succeeded; it does not mean the external effect completed.

### Query response

```json
{
  "data": {},
  "projectionVersion": 19,
  "asOfSequence": 1220,
  "generatedAt": "2026-08-11T18:00:01Z"
}
```

### Event

```json
{
  "protocolVersion": "1.0",
  "eventId": "evt_01J...",
  "sequence": 1221,
  "type": "agent.run.output.appended",
  "occurredAt": "2026-08-11T18:00:02Z",
  "recordedAt": "2026-08-11T18:00:02.010Z",
  "workspaceId": "wsp_01J...",
  "projectId": "prj_01J...",
  "correlationId": "cor_01J...",
  "causationId": "cmd_01J...",
  "actor": { "type": "agent", "id": "run_01J..." },
  "aggregate": { "type": "agentRun", "id": "run_01J...", "revision": 12 },
  "data": {},
  "redaction": "client_safe"
}
```

Events are immutable facts in past tense. Commands use imperative names. Queries use noun/get/list/search names.

## 3. WebSocket session

Client connects with an authenticated session and sends:

```json
{"type":"subscribe","subscriptionId":"sub_1","afterSequence":1200,"filters":{"projectIds":["prj_01J..."],"eventPrefixes":["agent.","runtime."]}}
```

Server responds with `subscribed`, replays available durable events, then sends live events. Client acknowledges highest contiguous sequence periodically. On retention gap the server sends `resync_required`; client refreshes queries and subscribes from their `asOfSequence`.

High-volume output uses `artifactId`, byte offset, and bounded preview events. The durable event log is not a terminal byte store.

Backpressure rules:

- server caps per-session queued bytes;
- presence/telemetry may be dropped with a gap marker;
- durable domain events are never silently dropped—connection closes with last safe sequence;
- client requests artifact ranges for historical logs.

## 4. Core command catalog

| Command | Required capability | Principal result/event |
|---|---|---|
| `project.register` | `project.manage` | `project.registered` |
| `project.updateConfiguration` | `project.manage` | `project.configuration.updated` |
| `task.create` | `task.write` | `task.created` |
| `task.decompose` | `task.write` | child tasks and dependency events |
| `reality.create` | `worktree.manage` | `reality.provisioning` → `reality.ready|failed` |
| `reality.archive` | `worktree.manage` | cleanup saga events |
| `agentRun.start` | `agent.execute` plus lease capabilities | run lifecycle events |
| `agentRun.sendMessage` | `agent.message` | `agent.run.message.queued` |
| `agentRun.pause|resume|cancel` | `agent.control` | normalized lifecycle event |
| `runtime.start|stop|restart` | `runtime.control` | runtime lifecycle events |
| `verification.run` | `verification.execute` | check events and report artifact |
| `review.request` | `review.write` | `review.requested` |
| `approval.decide` | `approval.decide` | `approval.decided` |
| `reality.merge` | `git.merge` | merge saga; rejects stale gates |
| `capabilityLease.grant|revoke` | `security.elevate` | audited lease events |
| `knowledge.create|supersede` | `knowledge.write` | knowledge events |
| `library.promoteCandidate` | `library.promote` | owner-approved promotion |

Every command schema declares `requiredCapabilities`, allowed aggregate states, idempotency semantics, timeouts, and emitted event families.

## 5. Core query catalog

- `workspace.dashboard`
- `project.get|list`
- `task.get|list|dag`
- `reality.get|list|compare`
- `agentRun.get|messages|contextManifest|usage`
- `runtime.get|list|logs`
- `graph.snapshot|neighborhood|path|impact|delta|timeline`
- `semanticDiff.get`
- `verification.getForHead`
- `review.get|listPending`
- `knowledge.search|provenance`
- `library.components|skills|patterns|taste`
- `events.auditSearch`

Queries return purpose-built projections. Pagination uses opaque cursors, stable sort keys, and bounded limits. Search responses state index freshness.

## 6. Error model

```json
{
  "error": {
    "code": "VERIFICATION_STALE",
    "message": "Verification targets a previous worktree head.",
    "retryable": true,
    "correlationId": "cor_01J...",
    "details": {
      "verifiedCommit": "abc123",
      "currentCommit": "def456",
      "requiredChecks": ["test", "typecheck"]
    }
  }
}
```

Required stable codes include `VALIDATION_FAILED`, `AUTHENTICATION_REQUIRED`, `CAPABILITY_DENIED`, `REVISION_CONFLICT`, `INVALID_STATE_TRANSITION`, `NOT_FOUND`, `PROVIDER_UNAVAILABLE`, `ADAPTER_CAPABILITY_UNSUPPORTED`, `WORKTREE_DIRTY`, `WORKTREE_CONFLICT`, `RUNTIME_UNHEALTHY`, `VERIFICATION_FAILED`, `VERIFICATION_STALE`, `INDEX_STALE`, `RATE_LIMITED`, `OPERATION_IN_PROGRESS`, and `INTERNAL_ERROR`.

Messages are safe for clients. Provider bodies, filesystem secrets, command lines with secret values, and stack traces are not returned.

## 7. Event taxonomy

Prefixes: `project`, `repository`, `task`, `reality`, `agent.run`, `runtime`, `verification`, `review`, `approval`, `graph`, `knowledge`, `component`, `skill`, `pattern`, `security`, `operation`, `system`.

Examples:

```text
task.created
reality.provisioning
reality.ready
agent.run.started
agent.run.output.appended
agent.run.input.required
agent.run.completed
runtime.healthy
verification.check.failed
graph.revision.indexed
approval.decided
security.capability.denied
```

Lifecycle events must include `from`, `to`, and a reason code where applicable. Output events include channel (`assistant`, `tool`, `stdout`, `stderr`, `system`), monotonic run-local offset, and artifact reference.

## 8. Compatibility rules

- Major version changes remove/rename semantics; clients and server negotiate supported majors.
- Minor versions add optional fields/events/commands.
- Existing enum values are never repurposed. Clients preserve unknown fields and render unknown events generically.
- Event schemas remain readable for the retention life of stored events.
- Golden fixtures are checked in for every event and error type.
- Schema diff CI rejects unannounced breaking changes.

## 9. Protocol acceptance tests

- Same idempotency key produces one side effect and identical command outcome.
- Reconnect after sequence N replays N+1 exactly once at the projection layer.
- Unknown optional fields do not break older generated clients.
- Stale expected revision yields `409 REVISION_CONFLICT`.
- Oversized, malformed, unauthenticated, and wrong-origin requests fail before dispatch.
- Output flood triggers documented backpressure without losing durable lifecycle events.
