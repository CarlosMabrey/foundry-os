# Product Design and UX Specification

## 1. Design intent

Foundry should feel like a calm, expensive instrument for software creation: spatial, tactile, precise, and alive but unhurried. It is Windows-native in behavior and accessibility without resembling administrative software.

Influences: Windows Fluent materials and input behavior, Arc’s spatial confidence, Linear’s precision, Figma’s canvas/inspector clarity, Ableton’s instrument density, and high-quality modern glass interfaces.

Avoid generic SaaS dashboards, purple gradients, card grids, decorative sci-fi HUDs, tiny timid type, excessive borders, and constant attention animation.

## 2. Information architecture

Global shell:

```text
Workspace rail | Project context | Spatial surface | Inspector
               |                 |                 |
               + command palette / notifications / connection state
```

Project modes are Universe, Build, Realities, Canvas, and Memory. Mode changes preserve current reality/task selection. A single selection model drives the surface, inspector, command palette, and deep link.

Desktop hierarchy:

1. Spatial working surface is dominant.
2. Current reality/runtime/agent state is persistent but quiet.
3. Inspector appears contextually rather than becoming a permanent wall of cards.
4. Timeline and command controls float at edges.
5. Raw logs/terminal are drawers, not the default product.

Mobile hierarchy:

1. pending decision or active incident;
2. preview/screenshot;
3. concise semantic change and verification;
4. conversation/voice;
5. graph neighborhood;
6. secondary logs.

## 3. Material layers

- **Background:** opaque near-black/Mica-like passive field with subtle project-specific atmosphere. No remote hardcoded video dependency.
- **Canvas:** app preview, graph, reality map, code structures.
- **Structural glass:** rails and persistent controls; low transparency, readable in all backgrounds.
- **Focus glass:** inspectors, agent cards, command palette, menus; stronger blur and separation.
- **Critical surface:** security/merge/destructive confirmation; mostly opaque and never visually ambiguous.

Glass is hierarchy, not decoration. Every translucent surface needs a tested opaque fallback for reduced transparency, remote compression, and contrast modes.

## 4. Tokens

Token namespaces:

```text
color.bg.* color.ink.* color.status.*
material.structural.* material.focus.* material.critical.*
space.* radius.* type.* motion.* depth.*
graph.node.* graph.edge.* graph.change.*
```

Default palette is neutral black/graphite with white ink and restrained semantic accents:

- cyan/blue: active/selected/live;
- green: verified/healthy/added;
- amber: waiting/stale/permission;
- red: failed/destructive/removed;
- violet only for generated/inferred claims if needed.

Status always pairs color with icon, shape, label, or texture. Background video may be an optional user-owned theme later, never the foundation of contrast.

## 5. Typography

Use a Windows-appropriate variable sans (initially Segoe UI Variable/system) and a dedicated monospace for code/log evidence. Proposed scale:

| Token | Size/line | Use |
|---|---|---|
| `display` | 40/44 | sparse dashboard greeting/major metric |
| `title-1` | 28/34 | project/surface title |
| `title-2` | 20/26 | inspector group/decision |
| `body-lg` | 16/24 | primary explanation |
| `body` | 14/21 | standard controls/content |
| `label` | 12/16 medium | labels/status, limited tracking |
| `caption` | 11/15 | provenance/timestamps; never critical action text |
| `code` | 13/20 | code/logs |

Minimum ordinary body is 14px desktop and 15–16px mobile. Uppercase wide tracking is reserved for short instrument labels.

## 6. Layout and responsiveness

- 4px base grid; standard spacing 8/12/16/24/32/48.
- Desktop rails can collapse; inspector width 320–480px and resizable.
- Canvas content is not forced into a card grid.
- At ≤900px, project rail collapses and inspector becomes a sheet.
- At ≤640px, one primary idea/action per screen; bottom navigation for Projects, Agents, Reviews, Preview, Chat.
- Touch targets ≥44px; pointer-specific hover never hides required information.

## 7. Core surface behavior

### Universe

Starts at architecture clusters, not individual functions. Zoom reveals packages/modules/components; selection opens evidence. Agent halos attach to modified regions. Health and change are overlays toggled separately to prevent visual overload.

### Build

Task DAG uses clear dependency geometry. Active run cards expose provider, task, reality, elapsed time, last meaningful action, blocked input, cost type, and capability badge. Streaming prose is secondary to state. A “Context provided” inspector makes retrieval auditable.

### Realities

Branching reality tree anchors all candidates to base commit. Compare supports two or three realities with aligned panes: preview, graph delta, semantic claims, checks, reviews, cost, and timeline. Merge/reject/fork are explicit commands with consequence previews.

### Canvas

Preview frames support desktop/mobile sizes, screenshots, annotations, and DOM/component context capture. Visual feedback records exact reality, URL, viewport, screenshot, coordinates, selected DOM path/component when available, and owner text/voice.

### Memory

Knowledge is grouped by type/status and always shows scope, source, confidence, freshness, and relationships. Approved/candidate/rejected/superseded are visually distinct. Context Debugger compares eligible vs included vs truncated.

## 8. State and honesty

Every data-bearing component supports:

- loading with progress/freshness where known;
- empty with a next action;
- disconnected with cached `as of` timestamp;
- degraded with affected capability;
- failed with evidence and retry;
- simulated/fixture only in development, clearly watermarked;
- stale when commit/config/index changed;
- live when connected to durable control-plane events.

Never use a pulsing green dot to imply success. “Agent completed,” “tests passed,” “runtime healthy,” and “approved” are separate states.

## 9. Motion

Motion explains causality and spatial continuity.

- 120–180ms micro feedback; 220–320ms panels; 400–700ms spatial transitions.
- Stable graph nodes move minimally between revisions; added/removed nodes enter/leave near causal neighbors.
- Reality fork animates from its base; merge collapses only after durable success event.
- Streaming agent activity uses low-amplitude breathing, not blinking.
- Respect reduced motion by cross-fading or instant state changes.
- No animation delays control availability or hides failure.

## 10. Command palette and voice

The command palette is global, contextual, searchable, keyboard-first, and previewable. Natural-language intent resolves to a proposed structured command that shows project, reality, provider, capabilities, and consequences before execution when sensitive.

Voice is first-class on phone but produces the same reviewable command proposal. Transcription status and whether audio leaves the device are explicit.

## 11. Accessibility and Windows behavior

- WCAG 2.2 AA contrast over worst-case material background;
- complete focus order and visible focus ring;
- keyboard graph navigation through an alternate tree/list projection;
- screen-reader labels for status transitions and live regions with throttling;
- high contrast and reduced transparency modes;
- Windows window controls, snap layouts, scaling from 100–200%, pointer/touch/pen support;
- never require graph visualization to complete a task—equivalent tables/lists exist.

## 12. Visual mockup specification workflow

The `visual/` directory is intentionally versioned separately from semantic UX:

```text
visual/
  README.md
  00-foundations.md
  01-global-shell.md
  02-universe.md
  03-build.md
  04-realities.md
  05-canvas.md
  06-memory.md
  07-mobile.md
  08-prototype-map.md
  assets/
```

Each iteration records hypothesis, mockup links/assets, exact viewport, interaction notes, accepted/rejected decisions, accessibility check, and component/token implications. Accepted changes update `DESIGN.md`; exploratory mockups never silently become requirements.

## 13. Design acceptance gates

- At 1440×900, the primary spatial surface remains dominant and critical status is readable without scrolling.
- At 390×844, owner can open review, preview, send feedback, and approve/reject with one hand and no horizontal scroll.
- All critical journeys work keyboard-only and with reduced motion/transparency.
- Every status shown can be traced to protocol/domain state; no invented “live” UI.
- Semantic comparison remains understandable without color.
- Contrast tests pass against all supported backgrounds.

## 14. Open visual decisions

Typography family, precise accent spectrum, ambient background system, graph visual grammar details, and shell density will be resolved through the `visual/` iterations. The semantic hierarchy and accessibility constraints above are fixed.
