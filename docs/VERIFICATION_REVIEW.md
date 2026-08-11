# Verification, Review, and Merge Readiness

## 1. Principle

Provider completion is not task completion. Verification creates deterministic evidence for a specific reality HEAD and configuration. Review interprets that evidence and code. Approval records an owner decision. Merge readiness is a computed projection over all three.

## 2. Verification configuration

Checks have:

```text
id, name, kind, command/executor
workingDirectory, dependencies[]
timeout, resourceLimits, required
artifacts, parser, freshnessInputs
```

Initial kinds: `format`, `lint`, `typecheck`, `unit`, `integration`, `build`, `runtime_health`, `e2e`, `accessibility`, `security`, `visual_capture`, and `custom`.

The check DAG must be acyclic. Independent checks run concurrently within limits. Required dependency failure marks downstream checks `blocked`, not failed.

## 3. Freshness

A verification suite is fresh only when all match:

- observed reality HEAD/content checkpoint;
- verification configuration hash;
- relevant lockfile/toolchain fingerprint;
- required runtime target/configuration where applicable;
- graph/semantic-diff revision required by policy.

Any mismatch sets merge readiness stale immediately.

## 4. Execution

Verification runs through the supervisor with read/write scope declared per check. Checks do not use the mutable agent’s provider session. Output becomes redacted artifacts; parsers produce typed findings while preserving raw evidence.

State:

```text
requested -> queued -> running -> passed|failed|cancelled
queued -> blocked
running -> timed_out|infrastructure_error
```

Infrastructure errors are not implementation failures. Retry policy is explicit and never converts repeated infrastructure failure into pass.

## 5. Review

Review types: code quality, architecture, security, performance, visual design, tests, accessibility. A reviewer may be deterministic tooling, read-only agent run, or owner.

Each finding contains severity, category, concise claim, entity/file location, evidence, commit hash, reviewer identity/version, confidence where generated, and status (`open`, `accepted`, `dismissed`, `resolved`, `superseded`).

Reviewer agents receive read-only capabilities and cannot fix findings in the same run. A fix requires a new task/attempt and fresh verification.

## 6. Approval

Approval decision: `approve`, `request_revision`, or `reject`. It binds owner actor, exact HEAD, verification configuration/hash, blocking-finding snapshot, reason, and time. HEAD or policy change invalidates approval for merge readiness without deleting its history.

## 7. Merge readiness projection

```text
ready = reality.review_required
  AND worktree policy-compliant
  AND required verification fresh and passed
  AND no blocking open findings
  AND owner approval matches current HEAD
  AND capability/policy permits merge
  AND target ref preflight succeeds
```

The UI lists every predicate with evidence. It never collapses them into an unexplained green badge.

## 8. Visual verification

UI work requires runtime health plus screenshots at configured viewports. Initial visual gate captures evidence and accessibility scan; pixel regression is introduced only for stable deterministic fixtures. LLM visual critique may create review findings but cannot pass deterministic gates or approve a merge.

## 9. Competitive comparison

Candidate realities must share a recorded base. Comparison normalizes:

- acceptance criteria results;
- required checks;
- semantic/graph changes;
- architecture/public API impact;
- runtime screenshots and interaction results;
- review findings;
- complexity/performance evidence;
- actual/estimated cost and duration.

Provider brand is visible but not a scoring input. Combining parts creates an integration task/reality; it does not cherry-pick implicitly.

## 10. Commands/events

Commands: `verification.run`, `verification.cancel`, `review.request`, `review.finding.decide`, `approval.decide`, `comparison.create`.

Events: `verification.started`, `verification.check.started`, `verification.check.passed`, `verification.check.failed`, `verification.check.blocked`, `verification.completed`, `verification.stale`, `review.requested`, `review.finding.created`, `review.completed`, `approval.decided`, `approval.invalidated`, `merge.readiness.changed`.

## 11. Acceptance gates

- Changing HEAD/config/lockfile invalidates freshness and approval as specified.
- Check DAG schedules parallel work and represents blocked vs failed accurately.
- Replay/cancel cannot duplicate checks or manufacture pass.
- Reviewer agents cannot write to the reality.
- Every merge-readiness predicate links to current evidence.
- Competitive comparison rejects or labels nonaligned bases.
- Visual work produces screenshots and accessibility evidence at required viewports.
