# Reuse Audit: `C:\Users\carlo\agentic-os-react`

Audit date: 2026-08-11  
Audit mode: read-only  
Repository status: accessible; one baseline commit plus substantial uncommitted changes  
Provenance: described as obtained from Skool; license/redistribution rights not established

## 1. Executive decision

Treat the repository as a visual/interaction prototype and learning source, not the Foundry codebase. Reuse concepts and, after provenance review, selectively adapt small UI primitives. Do not extend its Express proxy or self-healing endpoint into the Foundry control plane.

No audited files were modified. Because the working tree is dirty, all current changes are presumed owner-owned.

## 2. What exists

- React 19 + TypeScript + Vite application with routes `/` and `/dashboard`.
- Tailwind v4, Motion, Lucide, React Router.
- Workspace package `@agentic-os/ui` with tokens and primitives.
- Canvas force graph and waveform components.
- Glass-on-dark dashboard with video background.
- Express proxy on port 8787 with OpenRouter debate streaming, cost estimates, SQLite history, a code-graph query, and a direct “self-heal” file-writing endpoint.
- `.code-graph/index.db` integration assumed by the server.
- PowerShell launcher for proxy + Vite.
- Baseline README remains the Vite template and does not describe the evolved prototype.

## 3. Reuse matrix

| Asset | Decision | Rationale / required adaptation |
|---|---|---|
| Monochrome glass material concept | Adapt | Strong fit with calm spatial instrument direction. Expand contrast, opacity fallbacks, semantic states, Windows accessibility, and avoid applying glass to every card. |
| `packages/ui/src/styles/tokens.css` organization | Adapt | Role-based tokens are useful. Replace uniformly tiny type, add status colors, depth/transparency/high-contrast modes, and rename into Foundry namespace. Copy only after license clearance. |
| `GlassSurface`, `Panel`, buttons/status primitives | Adapt | Small composable API is promising. Add semantic HTML guarantees, ref forwarding, keyboard/focus tests, disabled/loading behavior, and Storybook/visual fixtures. Do not preserve dashboard-specific assumptions. |
| Motion principle: slow calm entrance, reduced-motion tokens | Reuse concept | Fits Foundry. Replace universal cascade with causal motion; ensure motion never delays control or state. |
| `NodeGraph` canvas interaction | Prototype/reference | Deterministic jitter, DPR cap, drag and hover are useful interaction lessons. Production graph needs typed directed edges, accessibility, stable temporal layouts, clustering, workerization, and >O(n²) scaling. Prefer Cytoscape first. |
| `Waveform`, `VideoBackdrop` | Discard from core | Waveform is simulated and outside core vertical spine. Remote hardcoded video competes with content, introduces availability/privacy risk, and should not underlie contrast. |
| `@agentic-os/ui` package boundary | Adapt | A separate UI package matches target structure. Rename, add build/test/docs discipline, and share with desktop/PWA. |
| Vite proxy config and PowerShell launcher | Reference only | Helpful developer ergonomics, but production needs Tauri attach/discovery and standalone signed control plane, typed config, safe lifecycle, and no fixed port assumption. |
| Dashboard information architecture | Discard | Six near-equal panels describe a general personal AI OS, not the Foundry project/realities/build/canvas/memory model. Fixtures and “Ministry/Dreaming/Voice” distract from core product. |
| `Lumina` landing route/assets | Discard | Unrelated template/brand and explicitly vestigial. |
| OpenRouter “Ministry of Experts” | Discard from core; retain Idea Lab concept | Hardcoded providers/models/prices and sequential streaming conflict with provider neutrality. Multi-perspective ideation can later use normal tasks/adapters with evidence and configuration. |
| Cost meter | Adapt concept | Foundry needs actual vs estimated cost, source timestamp, per-run/task/reality aggregation, and provider-neutral usage. Do not hardcode price tables in UI/server. |
| SQLite debate history | Discard schema | Foundry’s versioned domain/event schema replaces it. The local SQLite choice itself aligns with the specification. |
| `/api/code-graph` endpoint | Discard implementation | Directly queries assumed `nodes/edges`, limits arbitrarily, lacks revisions, reality/base alignment, typed registry, freshness, evidence, pagination, and access boundary. Preserve only the idea of graph-backed UI. |
| `/api/self-heal` | Explicitly discard | It asks models for complete file replacements and writes them directly in the project root after model-only approval. It lacks managed worktree isolation, capability leases, patch validation, atomic recovery, Git evidence, tests, owner approval, and durable audit. This violates INV-002/003/005/009/012/013. |
| Server-side key placement | Reuse principle | Keeping credentials out of browser is correct. Replace `.env` loading with opaque references and Windows secret broker; add redaction and scoped leases. |
| SSE parsing in `Dashboard.tsx` | Reference only | Shows live interaction value. Foundry uses versioned WebSocket domain events and artifact ranges, with backpressure/resume. |

## 4. Specific technical risks found

### Direct model-to-filesystem mutation

`POST /api/self-heal` collects project context, asks an orchestrator for target files, treats malformed reviewer JSON as approval in one branch, requests complete replacement content, and writes with `writeFileSync`. There is no worktree, patch parser, expected hash, backup saga, test gate, human decision, or safe recovery. This code must not be moved into Foundry.

### Path containment is insufficient

The string `startsWith(PROJECT_ROOT)` check is vulnerable to prefix ambiguity and does not address Windows reparse points/case/device paths. Foundry must use canonical relative-path containment and reparse-point defenses defined in `SECURITY.md`.

### Provider and pricing coupling

Models, orchestration roles, and approximate July 2026 prices are constants. Foundry adapters/configuration must stamp provider-reported or sourced estimates and keep provider fields outside core domain types.

### Graph mismatch

The UI package graph accepts undirected ID pairs and four visual tiers; the API returns typed relation objects. `Dashboard.tsx` maps these into display IDs and tuples, losing relation type/confidence and risking collisions. This validates the need for one generated graph projection contract.

### Prototype data honesty

Several panels are fixture/simulation data. Foundry’s design must label fixture, cached, stale, live, verified, and estimated states from protocol truth.

### Runtime/process lifecycle

The launcher is convenient for development but couples child proxy lifetime to the foreground Vite script and reuses any health responder on the port. Foundry requires signed/executable identity, lock/discovery, independent persistence, and process reconciliation.

### Encoding/documentation hygiene

Audited text displays mojibake in several files and the root README is still a Vite template. A clean UTF-8 policy, formatting gates, and docs-as-contract are required.

## 5. Safe extraction plan (only after DEC-005 is resolved)

1. Record license, source, author, and permitted derivative use.
2. Do not merge histories or copy the dirty working tree wholesale.
3. Create clean-room Foundry tokens from `DESIGN.md`, using the prototype only for visual comparison.
4. Port at most the approved primitive behaviors into `packages/ui`, with new names/tests/accessibility.
5. Rebuild graph visualization against generated Foundry graph projections.
6. Validate at 1440×900, 390×844, high contrast, reduced transparency, reduced motion, keyboard, and screen reader.
7. Preserve attribution if the license requires it.

## 6. Reuse acceptance gate

No code is copied until provenance is documented. Any adapted component must:

- contain no prototype product fixtures or provider logic;
- use Foundry tokens and public types;
- pass accessibility and visual regression tests;
- support opaque/reduced-transparency mode;
- map to real protocol state when stateful;
- meet the package ownership boundary in `CONTRIBUTING_AGENTS.md`.

## 7. Final classification

**Reuse:** aesthetic restraint, role-based token philosophy, calm motion, local-secret principle.  
**Adapt after license check:** UI package boundary, glass primitives, selected buttons/status components, graph drag/hover behavior, cost presentation.  
**Discard:** unrelated landing page, fixture dashboard structure, hardcoded video, simulated voice as core, Express proxy as architecture, debate schema/provider constants, current graph endpoint, and direct self-healing writes.
