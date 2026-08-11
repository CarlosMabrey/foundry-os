# Build Surface

Status: candidate v1

## Purpose

Build is the orchestration workspace: task intent, DAG, agents, context, permissions, input requests, usage, verification, and review. Chat is one tool inside it, not the organizing object.

## Layout

- Center: task DAG or selected run activity.
- Left context panel: project modes plus task filters/queue.
- Right inspector: selected task/run/context/capabilities.
- Bottom drawer: conversation, structured output, logs, or terminal artifact tail.

## Task card

Shows title, state, dependencies, reality, assigned adapter/profile, elapsed/queue time, last meaningful action, blocked input, verification/review summary, and actual/estimated cost label. Provider brand is secondary.

## Run activity

Normalized activity groups plan updates, messages, tools, file/Git observations, permission/input requests, usage, and lifecycle. Raw transcript is expandable. Streaming text does not reorder durable events or imply task progress.

## Orchestration

Cooperative mode shows dependency edges and integration task. Competitive mode groups candidates under one task with shared base/acceptance. Parallel execution controls expose capacity and capability limits.

## Context debugger

Inspector tabs: Included, Excluded, Stale/Conflicted, Budget. Each item shows source, scope, score explanation, bytes/tokens, and evidence. “Open exact context” shows immutable supplied artifact.

## Permissions

Permission request states exact capability, scoped path/host/tool, reason, request fingerprint, duration, and Deny/Allow once options. It cannot be buried in logs.

## Acceptance

- Blocked runs and required owner input are obvious without reading transcript.
- User can trace task → run → reality → context → capability → output.
- Completion remains distinct from verification/review.
- Event flood remains readable and keyboard accessible.
