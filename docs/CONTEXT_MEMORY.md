# Context and Memory Specification

## 1. Purpose

Foundry memory is an attributable knowledge graph. The Context Compiler produces a bounded, inspectable snapshot for a specific run. It does not dump all project history into a prompt or rely on a mutable `memory.md`.

## 2. Knowledge object

Required fields:

```text
id, workspaceId, projectId?
type, scope, contentArtifactId
sourceKind, sourceRef, confidence
status, lastVerifiedAt, supersedesId?
relatedEntityIds[], createdAt, revision
```

Types: `fact`, `decision`, `preference`, `failure`, `pattern`, `architecture`, `documentation`, `discovery`. Status: `candidate`, `approved`, `stale`, `superseded`, `rejected`.

Generated discoveries default to candidate. Decisions from explicit owner actions may be approved immediately with provenance. Confidence and approval are separate.

## 3. Sources and provenance

Sources include owner input, checked-in docs/ADR, code/graph observation, runtime/test evidence, agent discovery, review finding, imported external document, and prior task result. Each knowledge claim points to immutable evidence and records extractor/compiler version when generated.

Conflicting claims coexist and are surfaced; Foundry never overwrites history to manufacture certainty.

## 4. Context compiler inputs

```text
task intent + acceptance criteria
reality/base commit + affected graph neighborhood
explicit owner attachments
approved decisions and project facts
relevant verified failures/patterns/components/skills
provider capability/format constraints
token/byte/section budgets
security and freshness rules
```

Deterministic retrieval precedes optional semantic retrieval. Embeddings remain disabled until DEC-004 is resolved; graph proximity, typed scope, recency, source authority, and text search are sufficient for the first implementation.

## 5. Compilation stages

1. Normalize task entities and explicit scope.
2. Build candidate set from graph neighborhood, task history, decisions, and attachments.
3. Filter by access, status, project/reality, freshness, and provider constraints.
4. Score by explicit attachment, governing decision, graph proximity, acceptance relevance, source authority, verified reuse, recency, and redundancy.
5. Deduplicate/cluster without losing provenance.
6. Allocate section budgets.
7. Render provider-neutral canonical context.
8. Adapt formatting through the provider adapter.
9. Persist immutable content artifact and manifest before process start.

## 6. Manifest

The manifest records compiler version, configuration hash, task/reality/head, total budget/use, ordered items, source/evidence, score explanation, status/freshness, included bytes/tokens, truncation method, and exclusion reason for notable candidates.

Context Debugger groups:

- explicitly included;
- selected automatically;
- eligible but budget-excluded;
- excluded by scope/security/status;
- stale/conflicted;
- unavailable/error.

The exact bytes supplied to the provider remain reproducible from the artifact.

## 7. Staleness

Knowledge may have explicit verification TTL or dependency entity IDs. A graph/entity change, decision supersession, failed validation, or elapsed TTL marks it stale. Stale items are excluded by default from authoritative sections but may appear in a clearly labeled caution/history section.

## 8. Write-back

After a run, Foundry may propose candidate discoveries, failures, components, patterns, skills, or taste statements. Proposal requires evidence and scope. Automatic write-back never marks a candidate approved and never modifies existing approved content; supersession requires owner action or deterministic source update policy.

## 9. Components, skills, patterns, taste

- Component candidates include source, framework, public API, dependencies, screenshots, usages, lineage, and verification.
- Skills include trigger, bounded procedure, required capabilities/tools, validation, failure cases, version, and performance evidence.
- Patterns include applicability, consequences, examples, counterexamples, and governing decisions.
- Taste statements are editable, scoped, and supported by explicit feedback or repeated acceptance/rejection evidence; inference confidence is visible.

Promotion always uses `library.promoteCandidate` with owner capability.

## 10. Commands/events

Commands: `knowledge.create`, `knowledge.verify`, `knowledge.supersede`, `knowledge.reject`, `context.compile`, `context.explain`, `library.proposeCandidate`, `library.promoteCandidate`.

Events: `knowledge.created`, `knowledge.marked_stale`, `knowledge.superseded`, `context.compilation.started`, `context.compiled`, `context.item.excluded`, `library.candidate.proposed`, `library.candidate.promoted`, `taste.corrected`.

## 11. Acceptance gates

- Same inputs/configuration produce byte-identical canonical context.
- Manifest reproduces exactly what the adapter received.
- Secret/scope-denied artifacts never enter candidates or prompt.
- Superseded and stale claims cannot silently appear as current facts.
- Conflicting decisions are visible and block authoritative compilation when unresolved.
- Candidate library items cannot self-promote.
- Retrieval evaluation fixtures measure inclusion of governing decisions and exclusion of distractors.
