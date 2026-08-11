# Master Mockup — Buildable Universe Shell

Status: candidate master direction  
Iteration: v1  
Date: 2026-08-11  
Generated with: built-in ImageGen using Directions 1, 3, 4, and 5 as references  
Reference frame: 1586 × 992

![Foundry master buildable Universe mockup](assets/06-master-buildable-universe.png)

## Design synthesis

This candidate combines:

- **Mica Observatory:** shell, contrast, restrained glass, evidence inspector;
- **Machined Instrument:** compact transport and operational clarity;
- **Liquid Aurora:** only the idea of bounded alternate realities and local change glow;
- **Spatial Blueprint:** stable topology, worktree alignment, project tree, and temporal comparison.

The result intentionally removes cosmic scenery, liquid 3D blobs, video backgrounds, particle fields, WebGPU requirements, excessive bloom, and ornamental agent avatars.

## Buildable layout contract

At desktop width, use one CSS grid:

```text
rows:    52px 1fr 76px
columns: 68px 220px minmax(640px, 1fr) 340px

title bar:       columns 1 / -1, row 1
global rail:     column 1, rows 2 / 4
project panel:   column 2, rows 2 / 4
universe canvas: column 3, row 2
timeline:        column 3, row 3
inspector:       column 4, rows 2 / 4
```

The mockup is wider than the reference design contract, so production should test the same proportions at 1440 × 900. The project panel collapses before the inspector; the global rail remains.

## Component map

```text
FoundryWindow
├── NativeTitleBar
├── GlobalRail
│   ├── WorkspaceMark
│   ├── GlobalNav
│   ├── ConnectionStatus
│   └── ProfileControl
├── ProjectContextPanel
│   ├── ProjectSwitcher
│   ├── ProjectModeNav
│   └── RepositoryTree
├── UniverseSurface
│   ├── CanvasToolbar
│   ├── ArchitectureGraph
│   │   ├── BaseRealityGroup
│   │   ├── WorktreeRealityGroup × N
│   │   ├── TypedNode
│   │   ├── TypedEdge
│   │   ├── ChangeTreatment
│   │   └── AgentPresenceAnchor
│   ├── Minimap
│   └── ZoomControl
├── TemporalTransport
└── RealityInspector
    ├── RealityHeader
    ├── IndependentHealthRows
    ├── SemanticChangeList
    ├── PreviewThumbnail
    └── RealityDecisionActions
```

## Feasibility map

| Visual element | Production implementation |
|---|---|
| Mica background | opaque graphite CSS background plus subtle local noise texture; native Mica where Tauri/Windows permits |
| Structural glass | one CSS token using translucent fill, `backdrop-filter`, and an opaque fallback |
| Reality regions | Cytoscape compound nodes or HTML/SVG overlays with one gradient and one 1px border |
| Graph topology | Cytoscape directed/compound layout, rendered in the central surface |
| Changed nodes | CSS/SVG stroke, small hatch pattern, or inset outline; no shader |
| Agent anchors | static SVG glyph anchored to affected graph entity; low-frequency CSS/Motion breathing only while active |
| Graph connectors | Cytoscape/SVG paths with deterministic routing |
| Timeline | ordinary React component with SVG tracks/markers; derived from durable events |
| Minimap | Cytoscape minimap or simplified canvas projection |
| Preview | authenticated gateway thumbnail or live iframe route |
| Inspector | mostly opaque React panel backed by reality/verification/semantic-diff queries |
| Motion | Motion layout transitions and opacity/transform only; stable graph positioning between revisions |

No visible element requires custom 3D rendering, continuous particles, video, or GPU-specific effects.

## Material and token limit

Keep the implementation disciplined:

- one opaque background material;
- one structural-glass material;
- one focus-glass material;
- one opaque critical/inspector material;
- two blur strengths maximum;
- three elevation levels maximum;
- cyan for active/selected;
- green only for verified health;
- amber for waiting or candidate-change emphasis;
- red only for reject/remove/failure;
- no purple in the default theme.

## Interaction contract

- Selecting MAIN or a worktree updates the inspector without changing modes.
- Hovering a reality emphasizes its branch and affected architecture neighborhood.
- Clicking a changed node opens evidence, not decorative animation.
- Timeline scrubbing changes graph overlay, agent attribution, semantic diff, and preview checkpoint together.
- The selected worktree keeps a stable spatial position between checkpoints.
- MERGE is enabled only from durable fresh verification state.
- FORK opens a structured task proposal.
- REJECT previews archival consequences before confirmation.

## Responsive reduction

```text
≥1280px: full grid
1000–1279px: project panel collapses to a drawer; inspector remains
720–999px: inspector becomes an overlay sheet; graph remains primary
<720px: mobile control surface, not a compressed desktop graph
```

## Buildability corrections to apply during implementation

The image is a concept, so production must correct these points:

1. Replace image-generated icons with one coherent accessible SVG icon set.
2. Use generated protocol types and real domain states for every label.
3. Treat CODEX, CLAUDE, and GEMINI as adapter/provider labels, not hardcoded layout slots.
4. Allow N realities through aggregation, scrolling, and filtering rather than fixed three-card geometry.
5. Use 14px minimum body text and 44px primary touch/action targets.
6. Provide a list/tree equivalent for the graph and reduced-transparency/high-contrast modes.
7. Keep the preview at a useful aspect ratio and never forward control-plane credentials into it.
8. Use stable graph layout algorithms so timeline scrubbing does not reshuffle the universe.

## Acceptance criteria for a coded prototype

- Matches this layout hierarchy at 1440 × 900 without horizontal scrolling.
- Central graph retains at least 55% of usable window width with project panel expanded.
- All visual states are backed by protocol queries/events; no simulated “live” state.
- Main, selected reality, changed nodes, verification, and decision actions remain understandable without color.
- Reduced transparency replaces glass with opaque surfaces without layout changes.
- Keyboard navigation reaches modes, project tree, graph/list projection, timeline, inspector, and actions.
- A fixture with 1 base + 3 realities renders at 60fps during ordinary pan/zoom on reference hardware.
- No continuous animation runs when the graph is idle.

## Prompt summary

The master prompt explicitly required a straight-on Windows production UI implementable with Tauri 2, React, CSS variables, ordinary SVG/canvas/Cytoscape, and Motion. It fixed the four-column/three-row shell, graph-first hierarchy, restrained palette, semantic inspector content, and practical controls while forbidding custom 3D, WebGPU, video backgrounds, particles, cosmic scenery, excessive bloom, generic dashboards, and impossible transparent materials.
