# Data Model

## 1. Storage rules

SQLite is authoritative for v1. Enable WAL, `foreign_keys=ON`, a busy timeout, and transactional migrations. Store timestamps as UTC RFC 3339 text or integer microseconds consistently; the implementation must choose one in migration 0001 and never mix.

IDs are UUIDv7/ULID-style opaque strings with type prefixes at API boundaries. Database foreign keys, not naming conventions, enforce ownership. Domain rows include `created_at`, `updated_at`, and `revision` where mutable.

Large or append-heavy content goes to a content-addressed artifact store:

```text
{workspaceData}/artifacts/sha256/ab/cd/<hash>
```

SQLite stores hash, byte length, media type, encryption/redaction class, producer, and logical references. Artifact writes use temp-file + fsync + atomic rename before the referencing transaction commits.

## 2. Core entity relationships

```mermaid
erDiagram
  WORKSPACE ||--o{ PROJECT : contains
  PROJECT ||--o{ REPOSITORY : uses
  PROJECT ||--o{ TASK : owns
  TASK ||--o{ AGENT_RUN : attempts
  TASK ||--o{ TASK_DEPENDENCY : has
  REPOSITORY ||--o{ REALITY : branches
  REALITY ||--o{ AGENT_RUN : executes_in
  REALITY ||--o{ RUNTIME : runs
  REALITY ||--o{ VERIFICATION_RUN : verifies
  AGENT_RUN ||--o{ AGENT_MESSAGE : communicates
  AGENT_RUN ||--o{ CONTEXT_MANIFEST : receives
  PROJECT ||--o{ GRAPH_REVISION : indexes
  GRAPH_REVISION ||--o{ GRAPH_CHANGE : contains
  PROJECT ||--o{ KNOWLEDGE_ITEM : knows
  REALITY ||--o{ REVIEW : receives
  REVIEW ||--o{ REVIEW_FINDING : contains
  REALITY ||--o{ APPROVAL : receives
  WORKSPACE ||--o{ EVENT : records
  ARTIFACT ||--o{ ARTIFACT_REF : referenced_by
```

## 3. Required tables

### Ownership and project

- `workspaces(id, name, settings_json, event_sequence, revision, ...)`
- `projects(id, workspace_id, name, slug, status, configuration_json, revision, ...)`
- `repositories(id, project_id, canonical_path, path_fingerprint, default_branch, remote_summary_json, observed_head, status, revision, ...)`

`canonical_path` is unique per workspace after Windows case-insensitive normalization. Registration never copies or mutates a repo.

### Tasks and orchestration

- `tasks(id, project_id, parent_task_id, title, intent, scope_json, acceptance_json, priority, mode, state, revision, ...)`
- `task_dependencies(task_id, depends_on_task_id, kind)`
- `operations(id, command_id, kind, desired_state, observed_state, step, retry_count, last_error_code, payload_json, revision, ...)`

Task state:

```text
draft -> ready -> queued -> active -> verifying -> review_required
review_required -> accepted | revision_requested | rejected
revision_requested -> queued
any nonterminal -> cancelled
```

Cycles in `task_dependencies` are rejected transactionally.

### Realities and Git

- `realities(id, project_id, repository_id, task_id, base_commit, branch_name, canonical_path, state, head_commit, dirty_state, writer_lease_id, archived_at, revision, ...)`
- `worktree_leases(id, reality_id, holder_type, holder_id, mode, issued_at, expires_at, revoked_at)`
- `git_observations(id, reality_id, observed_at, head_commit, status_porcelain_artifact_id, diff_artifact_id)`

Reality state:

```text
requested -> provisioning -> ready -> active -> review_required
review_required -> merging -> merged
ready|active|review_required -> archiving -> archived
provisioning|merging|archiving -> failed (reconcilable)
```

`base_commit` is immutable. `head_commit` is observed, not trusted from provider messages. A reality may be dirty during execution; merge preflight requires policy-compliant clean/committed state.

### Agents

- `provider_configs(id, workspace_id, adapter_kind, display_name, executable_ref, config_json, enabled, revision, ...)`
- `agent_runs(id, task_id, reality_id NULL, provider_config_id, attempt, state, provider_session_ref, process_id, capability_lease_id, context_manifest_id, started_at, ended_at, exit_json, usage_json, revision, ...)`
- `agent_messages(id, run_id, ordinal, direction, role, content_artifact_id, provider_message_ref, created_at)`
- `process_records(id, owner_kind, owner_id, pid, creation_time, executable_path_hash, job_identity, state, exit_code, ...)`

Agent run state:

```text
requested -> preparing -> starting -> running
running -> waiting_input | paused | cancelling | completed | failed
waiting_input -> running | cancelling
paused -> running | cancelling
cancelling -> cancelled | failed
starting -> failed
```

`completed` means provider attempt ended normally. It does not imply verified or accepted.

### Runtime and verification

- `runtime_targets(id, project_id, name, driver_kind, working_directory, command_json, environment_refs_json, healthcheck_json, revision, ...)`
- `runtimes(id, reality_id, target_id, state, port_lease_id, process_id, route_key, health_json, started_at, stopped_at, revision, ...)`
- `port_leases(id, port, protocol, holder_kind, holder_id, issued_at, released_at)`
- `verification_runs(id, reality_id, commit_hash, configuration_hash, state, started_at, ended_at, summary_json, revision, ...)`
- `verification_checks(id, verification_run_id, name, kind, state, duration_ms, artifact_id, evidence_json)`

A verification is fresh iff its `commit_hash` equals observed reality `head_commit` and its `configuration_hash` equals current required-gate hash.

### Graph and semantics

- `graph_entities(id, project_id, kind, stable_key, display_name, language, first_seen_revision_id, last_seen_revision_id, metadata_json)`
- `graph_relations(id, project_id, kind, source_entity_id, target_entity_id, stable_key, confidence, provenance, first_seen_revision_id, last_seen_revision_id, metadata_json)`
- `graph_revisions(id, project_id, repository_id, reality_id NULL, commit_hash NULL, parent_revision_id NULL, source_fingerprint, state, indexed_at, stats_json)`
- `graph_changes(id, graph_revision_id, subject_kind, subject_id, operation, before_json, after_json, evidence_artifact_id)`
- `semantic_diffs(id, base_graph_revision_id, target_graph_revision_id, state, summary_json, artifact_id, model_metadata_json NULL)`

Canonical graph rows represent identity/lifetime; revisions and changes represent time. Do not duplicate full graph rows per revision.

### Knowledge and personal libraries

- `knowledge_items(id, workspace_id, project_id NULL, type, scope_json, content_artifact_id, source_kind, source_ref, confidence, last_verified_at, supersedes_id NULL, status, revision, ...)`
- `context_manifests(id, run_id, compiler_version, budget_json, content_artifact_id, manifest_json, created_at)`
- `components(id, workspace_id, project_id NULL, name, framework, source_ref, status, lineage_json, metadata_json, revision, ...)`
- `component_usages(component_id, project_id, entity_id, graph_revision_id, evidence_json)`
- `skills(id, workspace_id, project_id NULL, name, version, trigger_json, procedure_artifact_id, validation_json, status, performance_json, revision, ...)`
- `skill_runs(id, skill_id, agent_run_id, version, outcome, evidence_json)`
- `patterns(id, workspace_id, project_id NULL, kind, content_artifact_id, evidence_json, status, revision, ...)`
- `taste_items(id, workspace_id, statement, polarity, scope_json, evidence_json, confidence, status, supersedes_id NULL, revision, ...)`

Candidate, approved, rejected, and superseded states are explicit. Promotions require a user-authored approval event.

### Reviews, approvals, events, security

- `reviews(id, reality_id, reviewer_kind, reviewer_ref, commit_hash, state, summary_artifact_id, revision, ...)`
- `review_findings(id, review_id, severity, category, entity_id NULL, file_ref_json NULL, evidence, status, ...)`
- `approvals(id, reality_id, subject_kind, subject_ref, decision, actor_id, reason, commit_hash, created_at)`
- `events(id, workspace_id, sequence, event_type, aggregate_type, aggregate_id, aggregate_revision, actor_json, causation_id, correlation_id, data_json, redaction_class, occurred_at, recorded_at)`
- `outbox(id, workspace_id, sequence, event_id, published_at NULL)`
- `capability_leases(id, subject_kind, subject_id, capability, scope_json, issued_by, issued_at, expires_at, revoked_at, reason)`
- `sessions(id, actor_id, device_id, credential_hash, state, expires_at, last_seen_at, ...)`
- `devices(id, workspace_id, name, public_key, trust_level, paired_at, revoked_at, ...)`
- `artifacts(...)` and `artifact_refs(...)`

Unique `(workspace_id, sequence)` and unique `event_id` are mandatory. State mutation and event/outbox insert occur in one transaction.

## 4. Sensitive-data classification

- `public_local`: ordinary client-safe metadata;
- `private`: project content and prompts;
- `sensitive`: raw transcripts, diffs, environment names, remote metadata;
- `secret`: credentials/values—must never enter general tables/artifacts;
- `security_audit`: capability/auth events with restricted retention.

Logs/events store secret-reference IDs only. Redaction occurs before persistence, not merely before display.

## 5. Retention and deletion

Default: domain events and decisions retained; verbose process output 30 days; screenshots 90 days; failed temporary artifacts 7 days. The owner can pin artifacts. Deleting a project is a deliberate two-phase operation: mark pending deletion, show dependent realities/artifacts, require confirmation, then remove managed data without touching the registered source repository unless separately requested.

Managed worktrees are recoverable until archive cleanup. Never cascade-delete audit rows silently; tombstone identifiers and retain minimal referential evidence according to policy.

## 6. Migration gates

- Migrations are numbered, immutable after release, and transactional where SQLite permits.
- Destructive transformations create a verified backup/copy and explicit compatibility gate.
- CI migrates an empty DB and representative previous-version fixtures.
- Application refuses startup on unknown newer schema.
- Every domain invariant has a database constraint where expressible and a domain test where not.

## 7. Data-model acceptance tests

- one writer lease uniqueness holds under concurrent transactions;
- event sequence has no duplicates and state/outbox cannot diverge;
- deleting/archive flows preserve registered source repositories;
- stale verification query changes immediately when HEAD changes;
- knowledge supersession forms no cycle;
- task DAG rejects cycles;
- path normalization prevents duplicate repositories on Windows casing variants;
- artifact hash mismatch is detected and quarantined.
