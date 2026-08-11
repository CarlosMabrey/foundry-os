# Prototype-to-Production Map

Status: living implementation map

## Frame ownership

| Visual frame/spec | Production route | Primary component | Backing query/events |
|---|---|---|---|
| Master Universe | `/projects/:id/universe` | `UniverseSurface` | `graph.snapshot`, `reality.list`, graph/reality/run events |
| Build | `/projects/:id/build` | `BuildSurface` | `task.dag`, `agentRun.get`, run/task/security events |
| Realities | `/projects/:id/realities` | `RealitiesSurface` | `reality.list/get/compare`, verification/review events |
| Canvas | `/projects/:id/canvas` | `CanvasSurface` | runtime/preview/screenshot/annotation queries/events |
| Memory | `/projects/:id/memory` | `MemorySurface` | knowledge/library/context queries/events |
| Mobile review | `/projects/:id/reviews/:reviewId` | `MobileReviewSurface` | review/reality/verification projections |

## Shared components

`FoundryShell`, `ProjectModeNav`, `ContextInspector`, `ConnectionBanner`, `CommandPalette`, `HealthEvidenceRow`, `DecisionActions`, `TemporalTransport`, `PreviewFrame`, and graph selection model.

## Prototype data rule

Mockup fixtures must declare `fixture: true` and display a development-only watermark. Production code cannot include fixture fallback that masquerades as live. Storybook/component fixtures remain separate from route data loaders.

## Delivery slices

1. Static semantic shell and tokens.
2. Generated protocol fixtures and honest state matrix.
3. Live query/event connection with fake control plane.
4. Graph/reality selection and timeline.
5. Runtime preview/evidence inspector.
6. Commands, permissions, and decision confirmation.
7. Responsive/mobile routes.
8. accessibility, recovery, and performance gates.

## Traceability

Every visual control maps to a protocol command/query/event or ephemeral UI behavior. Add the mapping here before implementing a new durable control. Controls with no domain backing remain disabled prototypes and cannot ship.
