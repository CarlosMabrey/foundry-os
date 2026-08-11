# Visual Mockup Specification Workspace

This directory is reserved for iterative Foundry OS mockup decisions. It separates exploration from accepted product requirements while the owner and assistant refine the UI/UX.

Current exploration: [01-global-shell.md](01-global-shell.md) contains five generated desktop directions. [09-master-mockup.md](09-master-mockup.md) synthesizes them into the candidate buildable master direction with a React/CSS/Cytoscape component map.

## Planned files

```text
00-foundations.md       # typography, color, materials, spacing, motion
01-global-shell.md      # dashboard, navigation, command palette, inspector
02-universe.md          # architecture/code graph and agent overlays
03-build.md             # tasks, agents, context, permissions, activity
04-realities.md         # worktree tree, preview, compare, merge review
05-canvas.md            # responsive preview, annotation, component lineage
06-memory.md            # knowledge/context/skills/components/taste
  07-mobile.md            # phone command and review surfaces
  08-prototype-map.md     # mockup frame -> production route/component/state
  09-master-mockup.md     # accepted-direction candidate and buildability map
  assets/                 # versioned PNG/SVG/video prototype artifacts
```

Files are created when their first mockup iteration begins. Do not prefill speculative visual details.

## Iteration template

```markdown
# <Surface> — Visual Specification

Status: exploratory | accepted | superseded
Iteration: vN
Date:
Viewport(s):
Related requirements/events:

## Hypothesis
## Primary user story
## Information hierarchy
## Frame inventory
## Interaction/state transitions
## Responsive behavior
## Accessibility and reduced-effects behavior
## Mockup assets
## Component/token implications
## Decisions accepted
## Ideas rejected (and why)
## Open questions
## Acceptance checks
```

## Decision rules

- A mockup is not a contract until marked accepted and reflected in `../DESIGN.md` when it changes global rules.
- Every frame names its backing query/events; fixture data is labeled.
- Include loading, empty, disconnected, degraded, failed, stale, and success variants.
- Record exact viewport and scaling.
- Preserve rejected options so later iterations do not repeat them without new evidence.
- Keep source prompts and generation settings beside generated assets when applicable.
- Mockups must include a non-graph/list alternative for critical graph tasks and a reduced-transparency variant for glass surfaces.

## First recommended iteration

Start with `01-global-shell.md` and three coordinated frames:

1. global dashboard with multiple projects and active realities;
2. selected project in Universe mode with one agent modifying a graph region;
3. mobile review-required flow for the same reality.

This tests the product’s identity across desktop and phone before polishing individual panels.
