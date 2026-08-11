# Realities and Compare Surface

Status: candidate v1

## Purpose

Realities presents managed worktrees as runnable alternatives and supports evidence-based comparison, revision, merge, fork, reject, and archive.

## Default view

A branch tree anchors every reality to immutable base commit. Each row/plate shows task, adapter, HEAD/dirty state, active agent, runtime, verification freshness, review status, and last activity. Archived/failed realities remain filterable.

## Reality detail

Tabs: Overview, Preview, Changes, Graph, Timeline, Tests, Reviews, Conversation, Context, Artifacts. Overview composes the current evidence without duplicating ownership.

## Compare

Two or three aligned candidates share fixed columns:

- live preview/screenshot at same viewport;
- acceptance criteria/checks;
- semantic and graph deltas;
- architecture/public API/data impact;
- review findings;
- performance/complexity;
- time and actual/estimated cost.

Scroll/selection is synchronized where meaningful. Differences are normalized to shared base. Misaligned bases produce a blocking warning or explicit rebase workflow.

## Decisions

MERGE opens exact commit/gates/target strategy. MODIFY creates a revision task in same reality when safe. FORK creates a new reality from explicit checkpoint. REJECT records reason and offers archive; it does not erase evidence. “Combine” creates Integration Reality D with selected concepts as acceptance criteria.

## Acceptance

- No candidate wins through provider branding or visual ordering.
- Stale/failed evidence is visible and cannot enable merge.
- Comparison remains useful with one preview unavailable.
- User can understand what archive removes and retains.
