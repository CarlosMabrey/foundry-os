# UI Implementation Specification

## 1. Authority

`DESIGN.md` defines the product language. `visual/09-master-mockup.md` is the candidate visual target. This document defines the buildable React architecture. Generated mockup pixels are not component contracts.

## 2. Frontend packages

```text
packages/ui          tokens, materials, accessible primitives
packages/app         routes, surfaces, view models, commands
packages/protocol    generated schemas/types/client
apps/desktop         Tauri host, native titlebar/system integration
apps/web             PWA entry, remote auth/service worker
```

`packages/ui` cannot fetch domain data. `packages/app` cannot call Tauri domain commands directly; all lifecycle uses the protocol client.

## 3. State

- TanStack Query owns server projections and invalidation by event sequence.
- Zustand owns ephemeral selection, panel sizes, viewport, open sheets, command-palette input, and unsent drafts.
- URL/deep-link state owns project, mode, selected reality/entity, and timeline checkpoint when shareable.
- Form state remains local until command submission.

No agent/runtime/task truth is stored exclusively in Zustand or inferred from animation.

## 4. Shell grid

The desktop master uses:

```css
grid-template-columns: 68px 220px minmax(640px, 1fr) 340px;
grid-template-rows: 52px minmax(0, 1fr) 76px;
```

Panels are resizable within tokenized bounds and persisted per device. Breakpoints follow `visual/09-master-mockup.md`. At mobile widths, use purpose-built routes—not CSS-scaled desktop.

## 5. Route map

```text
/
/projects/:projectId/universe
/projects/:projectId/build
/projects/:projectId/realities
/projects/:projectId/canvas
/projects/:projectId/memory
/projects/:projectId/reviews/:reviewId
/settings/*
/pair
```

Selection uses query/route segments such as `reality`, `entity`, `checkpoint`, and `compare`. Invalid/stale IDs resolve to a typed not-found/recovery state.

## 6. Master components

`FoundryShell`, `NativeTitleBar`, `GlobalRail`, `ProjectContextPanel`, `ProjectModeNav`, `RepositoryTree`, `UniverseSurface`, `ArchitectureGraph`, `RealityOverlay`, `TypedGraphNode`, `AgentPresenceAnchor`, `CanvasToolbar`, `GraphMinimap`, `TemporalTransport`, `ContextInspector`, `RealityInspector`, `HealthEvidenceRow`, `SemanticChangeList`, `PreviewFrame`, `DecisionActions`, `CommandPalette`, `ConnectionBanner`, and `CriticalConfirmation`.

Components consume purpose-built view models with `status`, `freshness`, `asOfSequence`, permissions, and evidence refs.

## 7. Event synchronization

One subscription manager maintains workspace event cursor. Durable events update/invalidate affected queries through a registry keyed by event prefix and aggregate. Events are deduplicated by ID/sequence. On gap/resync, UI marks projections stale, refreshes snapshots, then clears the banner only after subscription resumes from snapshot sequence.

Optimistic UI is limited to reversible local intent (selection, draft, pending button). Lifecycle state changes display `command accepted`/operation progress and wait for durable events.

## 8. Graph implementation

Begin with Cytoscape in a worker-assisted projection pipeline:

- compound nodes for base/reality/architecture clusters;
- typed directed edges;
- stable positions cached by graph revision/layout version;
- viewport aggregation before large element counts;
- HTML/SVG overlays only for controls and selected detail;
- list/tree equivalent sharing selection model.

Timeline updates graph delta styles and visibility without recreating the whole canvas. Motion interpolates stable positions and opacity; reduced motion switches instantly.

## 9. Materials and tokens

All values come from semantic CSS variables. Default dark theme provides opaque background, structural glass, focus glass, and opaque critical surface; two blur strengths and three elevations maximum. `prefers-reduced-transparency`, high contrast, remote/browser compatibility, or insufficient GPU uses opaque fallback without layout change.

## 10. Loading/error honesty

Every surface supports loading, empty, disconnected/cached, degraded, stale, error, permission-denied, and success. Skeletons mirror final geometry and stop after bounded time. A green state always names what was verified. Provider completed, runtime healthy, tests passed, review approved, and merged remain separate.

## 11. Commands and confirmations

Buttons resolve capability and aggregate state from server projection. Sensitive action opens a structured confirmation containing exact project/reality/commit, consequences, required capability/lease, verification freshness, and typed command preview. Double submission uses stable idempotency key until outcome.

## 12. Accessibility

- semantic landmarks and headings;
- roving tabindex/keyboard shortcuts with discoverable help;
- graph list/tree projection and announced selection/change summaries;
- throttled live regions for agent/event streams;
- focus restoration across sheets/dialogs/mode changes;
- 44px mobile targets, 14px desktop body minimum;
- no state encoded solely by color/motion;
- tested at 100/125/150/200% Windows scaling.

## 13. Performance budgets

- shell interaction within 2s warm start;
- route transition feedback within 100ms;
- event-to-visible-state p95 under 250ms locally;
- 60fps ordinary graph pan/zoom at 2k visible elements on reference hardware;
- no continuous animation while idle;
- code-split Monaco, heavy graph analysis, Canvas tools, and Memory libraries;
- bound DOM rows with virtualization for logs/events/trees.

## 14. Test gates

- component state matrix in Storybook/fixture harness;
- generated protocol type compilation;
- Playwright desktop 1440 × 900 and mobile 390 × 844 journeys;
- keyboard-only and automated accessibility checks;
- disconnected/resync, stale verification, capability denial, operation recovery;
- screenshot capture for master shell at standard Windows scaling;
- reduced motion/transparency/high contrast;
- performance trace for graph and event flood fixture.

## 15. Forbidden shortcuts

- hardcoded provider slots or model/pricing text;
- giant dashboard component owning subscriptions and business logic;
- direct WebSocket mutations without query reconciliation;
- inventing success from process/output text;
- iframe preview sharing control origin;
- canvas-only critical navigation;
- reproducing generated-image blur/bloom literally when tokens/fallbacks cannot support it.
