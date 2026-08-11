# Product Specification

## 1. Product definition

Foundry OS is a personal, Windows-first operating environment for building and managing software with autonomous coding agents. It presents software as living, runnable realities rather than files, terminals, and chats.

Primary user: one highly technical owner managing multiple personal applications and many concurrent coding runs.  
Primary platform: Windows desktop.  
Companion surface: responsive authenticated web/PWA for phone and browser.  
Not a goal: enterprise multi-tenancy, team planning, cloud IDE replacement, or a general personal-life assistant.

### North-star outcome

From one place, the owner can ask for work, observe agents, compare independent implementations, run each worktree, understand structural changes, review evidence, communicate from a phone, and merge or reject with confidence.

### Core nouns

- **Workspace:** the owner’s Foundry installation and global libraries.
- **Project:** Foundry metadata around one software product.
- **Repository:** a registered local Git repository.
- **Task:** user intent plus constraints and acceptance criteria.
- **AgentRun:** one provider execution attempt for a task.
- **WorktreeReality:** managed Git state plus agent, runtime, graph delta, tests, artifacts, context, and review state.
- **Runtime:** a supervised executable application for a reality.
- **Artifact:** immutable output such as logs, screenshots, patches, test reports, or provider transcripts.
- **Knowledge:** attributable fact, decision, preference, failure, discovery, documentation, or pattern.

## 2. Product principles

1. Models are interchangeable workers; Foundry owns the workplace.
2. Worktrees are first-class realities, never hidden implementation details.
3. The graph is a navigation and reasoning surface, not decoration.
4. Every meaningful transition becomes a durable event.
5. Deterministic evidence comes before generated explanation.
6. The owner can always see why an agent received context or permission.
7. The system is calm, spatial, and alive without becoming a noisy dashboard.
8. Mobile compresses decisions, previews, and conversation—not the entire IDE.

## 3. User journeys

### J-01: First project to live reality

1. Register a local Git repository.
2. Foundry detects default branch, packages, runtime candidates, test commands, and security risks.
3. Owner confirms configuration.
4. Owner creates a task in natural language and selects provider or Auto.
5. Foundry creates an isolated worktree and capability lease, compiles context, then starts the agent.
6. Events show plan, file activity, questions, usage, and health.
7. Foundry starts the app in assigned ports and publishes an authenticated preview URL.
8. Verification produces evidence bound to the current commit.
9. Owner reviews semantic diff, preview, screenshots, tests, and conversation.
10. Owner merges, asks for revision, forks, or rejects.

Acceptance:

- UI restart between steps 5 and 8 loses no durable state and does not stop the run.
- A failed runtime or adapter is distinguishable from a failed implementation.
- Merge cannot proceed with stale verification.

### J-02: Competitive reality fork

The owner sends one task to two or more providers. Each gets its own worktree, context snapshot, ports, and agent run. The Compare view aligns behavior, graph delta, screenshots, tests, complexity, cost, and review findings. Combining candidates creates a new task/reality; Foundry never splices dirty worktrees implicitly.

Acceptance:

- Candidates share a recorded base commit.
- Provider identities do not affect comparison fields.
- A winner can be merged without deleting losing evidence.

### J-03: Cooperative orchestration

A parent task becomes a DAG of bounded subtasks. Dependencies are explicit. Parallel children use separate realities unless declared read-only. Integration is a separate task with conflict and verification gates. Agent delegation cannot expand capabilities beyond the parent lease.

### J-04: Remote phone review

The owner receives a review-required notification, authenticates a paired phone, opens a sanitized preview, sees semantic changes and test evidence, sends feedback, and can approve/reject/fork/pause. Production deployment and unrestricted shell access are unavailable by default.

### J-05: Temporal graph review

The owner scrubs from base commit through indexed checkpoints. The graph shows added, removed, modified, and relationship changes; selecting a node reveals code evidence, tests, agent actions, and runtime screenshots at that point.

### J-06: Reuse flywheel

Foundry notices repeated, approved components/workflows/patterns. It proposes a candidate with lineage and evidence. The owner may compare, promote, merge, or ignore. Nothing enters the approved global library automatically.

## 4. Product surfaces

### Global dashboard

Shows projects as living systems: active runs, health, realities, pending reviews, recent failures, overnight changes, and a global command bar. It does not default to chat history.

### Universe

Spatial project view combining architecture, services, components, routes, data, worktrees, agents, runtime health, and task overlays. Agents appear over graph regions they modify.

### Build

Task DAG, conversations, plans, live agents, logs, context, permissions, cost, queue, reviews, and orchestration controls. Provider transcript is available but normalized state is primary.

### Realities

Branch/worktree tree and comparison workspace. Each reality exposes preview, semantic diff, graph overlay, tests, logs, screenshots, context, conversation, and merge controls.

### Canvas

Live preview, responsive frames, component explorer, tokens, screenshot history, annotations, component lineage, and visual feedback. Later direct manipulation must capture DOM/component/screenshot coordinates as attributable context.

### Memory

Knowledge, decisions, provenance, staleness, failures, patterns, components, skills, and taste. Context Debugger shows included, excluded, stale, and truncated items for each run.

### Idea Lab (post-core)

Temporary product, architecture, visual, research, skeptic, and wild-idea personas produce concept nodes. Ideation agents cannot edit production code. Selected concepts must become a spec/task before execution.

## 5. Functional requirements

### Projects and realities

- FR-P01 register/unregister without changing repository contents;
- FR-P02 detect Git and framework configuration, then require confirmation;
- FR-P03 create managed worktrees from an immutable base commit;
- FR-P04 maintain one writer lease per worktree;
- FR-P05 preserve stopped/failed realities until explicit archival;
- FR-P06 merge through a deterministic preflight and auditable command.

### Agents and tasks

- FR-A01 support Claude Code, Codex, Gemini CLI, OpenCode, and Generic CLI through adapters;
- FR-A02 start/pause/resume/message/cancel/status/usage/event streaming where provider capabilities allow;
- FR-A03 expose unsupported capability explicitly, never simulate success;
- FR-A04 support cooperative DAGs and competitive forks;
- FR-A05 require fresh verification and independent review policies;
- FR-A06 recover orphaned provider processes after control-plane restart when safely identifiable.

### Runtime and preview

- FR-R01 detect common React/Vite/Next/Node/Python/FastAPI/Flask/Tauri/Electron runtimes;
- FR-R02 allocate ports without collision and persist leases;
- FR-R03 capture stdout/stderr, health, PID identity, start/stop reason, and environment manifest;
- FR-R04 proxy previews at stable reality-scoped URLs;
- FR-R05 support desktop and paired mobile sessions without exposing arbitrary ports.

### Intelligence

- FR-I01 index filesystem, Git, syntax, symbols, references, framework semantics, and runtime/test evidence;
- FR-I02 support graph filtering, clustering, search, path/dependency/impact tracing, overlays, and time travel;
- FR-I03 create semantic diffs with evidence links and confidence;
- FR-I04 compile bounded context and store a manifest of exactly what was sent;
- FR-I05 mark knowledge staleness and provenance.

### Personal systems

- FR-L01 manage project/global components with lineage and screenshots;
- FR-L02 promote validated workflows to versioned skills only with owner approval;
- FR-L03 retain approved architecture patterns;
- FR-L04 record explicit design taste and evidence from acceptance/rejection, while allowing correction/deletion.

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Startup | Warm desktop shell interactive in ≤2s on reference hardware; control-plane attach status visible by 3s. |
| Durability | Acknowledged commands and events survive abrupt UI termination; SQLite transactions use WAL and foreign keys. |
| Scale v1 | 50 concurrent registered runs, 10 active provider processes, 20 runtimes, 1M graph edges stored, and 10k aggregated visible graph elements. |
| Latency | Local command acknowledgment p95 ≤150ms excluding side effect; new durable event visible p95 ≤250ms. |
| Offline | All local lifecycle, history, graph, runtime, and supported local adapters work without Foundry cloud. |
| Accessibility | WCAG 2.2 AA target, complete keyboard path, reduced motion, high-contrast fallback, 44px touch targets on mobile. |
| Recovery | Reconcile processes, worktrees, ports, and active runs within 10s after control-plane restart. |
| Observability | Correlation IDs across command, event, task, run, process, runtime, and artifacts. |

## 7. Product-wide acceptance suite

The v1 critical journey is accepted when an automated test on Windows can:

1. create a temporary Git repo and register it;
2. create a task and reality from a known commit;
3. run a fake streaming adapter that edits and commits a file;
4. close/reopen the UI while execution continues;
5. detect and launch a fixture web runtime;
6. access it only through the gateway;
7. index code and produce a base/current graph delta;
8. run configured tests and bind results to HEAD;
9. display desktop and mobile review projections;
10. reject a stale merge, refresh verification, merge, then archive safely;
11. restart the control plane and reconcile all terminal state;
12. prove secrets and raw credentials are absent from DB/log snapshots.

## 8. Out of scope for v1

- multi-user organizations, billing, marketplace, and enterprise RBAC;
- production deployment automation;
- arbitrary phone shell/terminal;
- autonomous promotion of skills/components/taste;
- generic life assistant, email, calendar, or company knowledge OS;
- cloud-hosted development environments;
- perfect language coverage or graph reconstruction;
- real-time collaborative editing.

## 9. Unresolved product decisions

Only the isolated decisions in `README.md` may remain unresolved for the first vertical slice. Visual decisions are versioned under `visual/`; unresolved styling must not block semantic information architecture or accessibility.
