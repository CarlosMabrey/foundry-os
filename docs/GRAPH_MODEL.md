# Code, Architecture, and Temporal Graph Model

## 1. Purpose

The graph is Foundry’s structural model and a primary navigation surface. It answers what exists, how it relates, what changed, who/what changed it, what may be affected, and what evidence supports each claim.

It is not a force-directed picture of filenames. Visual layout is a projection over a typed, temporal, evidence-backed graph.

## 2. Layered graph

1. **Physical:** repository, package, directory, file.
2. **Code:** module, namespace, class, type, function, method, symbol.
3. **Application:** component, route, API endpoint, service, job, database table/column, event/topic.
4. **Runtime:** process, runtime target, preview, test/check, environment.
5. **Work:** task, agent run, reality, commit, review, decision, artifact.
6. **Personal intelligence:** knowledge, component-library item, skill, pattern, taste rule.

Cross-layer edges make the graph useful. Example: `AgentRun MODIFIED Function`, `Component RENDERS Component`, `API WRITES Table`, `Reality RUNS Runtime`, `Decision GOVERNS Module`.

## 3. Type registry

Node and edge kinds are namespaced, versioned registry entries, not free strings. Initial edges:

```text
CONTAINS IMPORTS EXPORTS CALLS REFERENCES IMPLEMENTS EXTENDS
RENDERS ROUTES_TO EXPOSES_API READS WRITES PUBLISHES SUBSCRIBES
DEPENDS_ON CONFIGURES TESTS PRODUCES
MODIFIES CREATED_BY RUNS_IN FORKED_FROM MERGED_INTO
GOVERNED_BY EVIDENCED_BY DERIVED_FROM RELATED_TO
```

Each edge has direction, source, target, provenance (`parser`, `lsp`, `framework`, `git`, `runtime`, `user`, `llm`), confidence, evidence reference, and validity interval. LLM edges are visually and queryably distinguishable.

## 4. Stable identity

`stable_key` derives from repository identity + language + entity kind + analyzer-qualified identity, never line number. Files use normalized repository-relative paths plus identity reconciliation for renames. Symbols use language server symbol identity when stable, otherwise container path + qualified name + signature fingerprint.

Identity reconciliation order:

1. exact analyzer key;
2. Git rename/copy evidence;
3. same-container signature/body fingerprint;
4. bounded similarity candidate marked uncertain;
5. new identity.

An uncertain rename is a claim, not destructive identity replacement. The owner or later evidence may reconcile it.

## 5. Indexing pipeline

```text
Repository checkpoint
  -> file inventory + Git metadata
  -> language detection
  -> tree-sitter syntax extraction
  -> LSP symbols/references/types where available
  -> framework analyzers
  -> runtime/schema/test observations
  -> normalized observation set
  -> identity reconciliation
  -> graph revision + change set
  -> optional semantic enrichment
```

Index input is a stable checkpoint: commit hash for clean revisions, or content fingerprint manifest for dirty worktree checkpoints. Watcher events trigger debounce and invalidation but are never the sole source of truth.

Indexers are incremental by content hash and analyzer version. An analyzer upgrade creates a new revision/fingerprint and must not masquerade as a code change; graph deltas classify `analyzer_change` separately.

## 6. Reality overlays

Main/base graph is immutable for a comparison. A reality overlay stores changes relative to `base_graph_revision_id`:

- added entities/relations;
- modified properties/signatures;
- removed entities/relations;
- attribution to commits, task, and agent runs;
- dirty checkpoint state and freshness.

Queries materialize `base + overlay` without copying the entire base graph. Competitive realities must share the same base graph revision or show an explicit non-aligned warning.

## 7. Temporal model

A timeline point references graph revision, Git/checkpoint identity, event sequence, reality, agent run, task, and optional screenshot/runtime/test evidence. The scrubber steps through meaningful checkpoints (commit, tool completion, verification, explicit snapshot), not every keystroke by default.

Time-travel queries are deterministic for durable revisions. Live dirty state is labeled volatile and may be compacted into an artifact after completion.

## 8. Semantic diff

Pipeline:

```text
Git diff
+ syntax/AST diff
+ graph delta
+ schema/runtime/config changes
+ verification evidence
+ optional bounded LLM explanation
= semantic diff
```

Output sections:

- behavior;
- architecture;
- public API/contracts;
- data/schema;
- UI/components/routes;
- dependencies/configuration;
- tests and coverage evidence;
- likely affected systems;
- risks/uncertainties;
- raw evidence links.

Every claim contains `claimId`, category, operation, entity references, evidence references, confidence, and generator (`deterministic` or model metadata). Generated prose with no evidence is omitted or labeled unsupported.

Merge readiness consumes deterministic gates, not the prose summary.

## 9. Graph API requirements

- snapshot by project/reality/revision;
- neighborhood with depth/type/direction filters;
- shortest/typed paths;
- dependency and reverse-impact traversal;
- full-text symbol/entity search;
- base-target delta;
- entity timeline and provenance;
- viewport clusters/aggregates with drill-down;
- work/task/agent overlay;
- freshness and analyzer coverage.

All queries are bounded by node/edge/time limits and return truncation/continuation metadata.

## 10. Visual grammar

Topology layout depends on question:

- architecture: hierarchical/compound;
- dependencies: directed layered;
- code neighborhood: radial;
- realities: branch/tree timeline;
- change: stable base layout with overlay animation;
- massive graphs: semantic clusters, not hairballs.

Color cannot be the only state cue. Added/modified/removed use shape/ring/texture plus restrained semantic color. Nodes retain position across adjacent revisions where possible so change reads as motion, not re-layout noise. Agents appear as overlays anchored to affected subgraphs, not permanent code nodes.

## 11. Performance budgets

- store at least 1M edges per workspace fixture;
- p95 one-hop neighborhood under 150ms for indexed local DB;
- initial useful architecture projection under 2s after query;
- client renders 2k visible elements smoothly and aggregates before 10k;
- full-project indexing is cancellable, resumable, and reports coverage;
- incremental change to visible graph under 2s for small file edits on reference project.

GPU rendering is deferred until profiling shows Cytoscape/worker aggregation cannot meet budgets.

## 12. Acceptance tests

- stable identity survives line movement and Git-confirmed file rename;
- analyzer-version changes do not appear as author code changes;
- overlay plus base equals a full index of the same reality for fixture repos;
- semantic claims link to existing evidence and deterministic claims reproduce;
- deleted relations disappear only after valid interval closes;
- competitive comparison rejects misaligned bases or explicitly rebases;
- layout snapshots preserve mental map across one small delta;
- truncated traversal never presents partial results as complete.
