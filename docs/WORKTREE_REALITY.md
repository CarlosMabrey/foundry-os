# Worktree Reality Specification

## 1. Purpose

A `WorktreeReality` is Foundry’s unit of isolated, runnable software change. It binds Git state to task intent, one writer lease, agent attempts, runtime targets, graph revisions, verification, screenshots, reviews, and decisions. A branch or directory alone is not a reality.

This document specializes INV-002, INV-003, INV-009, and INV-013.

## 2. Identity and paths

Each reality has an immutable ID, project/repository ID, task ID, base commit, and creation reason. Generated paths use IDs, not prompt text:

```text
{foundryData}/worktrees/{projectId}/{realityId}/repo
```

The human branch name is derived and sanitized:

```text
foundry/{shortTaskSlug}-{shortRealityId}
```

Canonical path containment must pass the Windows checks in `SECURITY.md`. The source repository may live anywhere; managed worktrees live under the Foundry data root unless a user-approved project override is configured.

## 3. Reality aggregate

Required fields:

```text
id, projectId, repositoryId, taskId
baseCommit, branchName, canonicalPath
desiredState, observedState, headCommit, dirtyState
writerLeaseId, graphBaseRevisionId
createdBy, createdAt, archivedAt, revision
```

Derived projections may include active run, runtimes, verification freshness, review status, semantic change summary, cost, artifacts, and merge readiness. They are not duplicated as authoritative columns.

## 4. Lifecycle

```text
requested -> provisioning -> ready -> active -> review_required
review_required -> merging -> merged
ready|active|review_required -> archiving -> archived
provisioning|merging|archiving -> failed
failed -> provisioning|merging|archiving (resume) | archiving
```

- `ready`: worktree exists, branch/ref/head/path match durable intent.
- `active`: at least one mutable run or runtime is active.
- `review_required`: task execution ended and current HEAD has verification/review work.
- `merged`: intended integration ref contains the recorded merge result.
- `archived`: processes/routes/leases are released and worktree cleanup is confirmed; evidence remains.

## 5. Provisioning saga

`reality.create` requires repository, task, immutable base commit, requested provider profile, and idempotency key.

Steps:

1. Validate task/repository and resolve the exact base commit.
2. Reserve reality ID, path, branch, and repository mutation lock.
3. Persist desired reality and `reality.provisioning` event.
4. Check path absence and branch/ref collision.
5. Invoke Git with argument arrays to create branch/worktree.
6. Observe `.git` linkage, path, branch, HEAD, and status using machine formats.
7. Persist observed state `ready`, graph base, and writer lease.
8. Release mutation lock and emit `reality.ready`.

Crash at any boundary leaves an operation record. Reconciliation inspects observed resources and resumes or safely removes only resources whose identity matches the operation.

## 6. Writer and reader leases

- Exactly one active writer lease per reality.
- A mutable `AgentRun` must hold it before process start.
- Lease heartbeat is supervisor-owned; expiry does not immediately permit a second writer until process reconciliation proves the former writer stopped.
- Read-only reviewers/indexers may coexist and receive filesystem-read capability only.
- A user editing the worktree externally marks `external_writer_detected`; Foundry pauses automated mutation and requests resolution.

## 7. Git observation

Foundry observes HEAD and status:

- before/after every provider tool boundary when available;
- on debounced filesystem change;
- before runtime start, verification, review, merge, and archive;
- during startup reconciliation.

Dirty state is typed: `clean`, `tracked_modified`, `untracked`, `conflicted`, `operation_in_progress`, or `unknown`. Provider claims never set Git truth.

## 8. Merge contract

`reality.merge` requires:

- owner capability `git.merge`;
- reality in `review_required`;
- clean or policy-approved committed worktree;
- observed HEAD equal to reviewed/approved commit;
- fresh required verification configuration and results;
- no unresolved blocking review finding;
- integration ref still at the preflight expected commit.

Merge is a saga:

1. acquire repository lock;
2. repeat preflight and record expected refs;
3. create a temporary integration worktree if needed;
4. apply configured strategy (`ff-only`, `no-ff`, `squash`) without checking out the owner’s source working directory;
5. run post-merge gates on the resulting commit when policy requires;
6. atomically update intended ref only if expected old value still matches;
7. record result commit and emit `reality.merged`;
8. preserve reality until later archive.

Foundry never merges by driving the user’s currently checked-out working directory.

## 9. Archive and cleanup

Archive stops active runs/runtimes, revokes leases/routes/ports, ensures evidence artifacts are durable, then removes the managed worktree using Git-aware cleanup. Branch deletion is a separate option and defaults off for unmerged work. Failures remain `failed:cleanup_required`; no broad recursive deletion is used until canonical identity is reverified.

## 10. Commands and events

Commands: `reality.create`, `reality.activate`, `reality.archive`, `reality.merge`, `reality.reconcile`, `reality.rebaseCandidate`, `reality.markExternalEditResolved`.

Events: `reality.provisioning`, `reality.ready`, `reality.head.changed`, `reality.dirty_state.changed`, `reality.writer.acquired`, `reality.external_writer.detected`, `reality.review_required`, `reality.merge.preflight_failed`, `reality.merging`, `reality.merged`, `reality.archiving`, `reality.archived`, `reality.reconciliation_required`, `reality.failed`.

## 11. Forbidden shortcuts

- using ordinary clones instead of managed worktrees without an explicit future driver;
- deriving paths directly from prompt text;
- multiple mutable agents in one reality;
- merging from the source checkout;
- trusting branch names or PID/path strings without observed identity;
- deleting failed worktrees with broad recursive commands;
- archiving evidence when removing filesystem state.

## 12. Acceptance gates

- Provisioning is idempotent across command replay and crash at every saga step.
- Concurrent create/merge/archive operations serialize per repository.
- External edits pause automated writes without losing them.
- A stale target ref or verification HEAD blocks merge.
- Merge never changes the source checkout’s branch, index, or uncommitted files.
- Archive retains task/run/graph/verification/review history.
- Windows path, case, junction, lock-file, and long-path fixtures pass.
