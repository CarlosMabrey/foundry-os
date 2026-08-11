# Foundry OS Agent Instructions

Read `docs/README.md` and the subsystem specification relevant to your task before editing.

Non-negotiable rules:

- The standalone control plane is the only writer of durable domain state.
- Provider, Git, runtime, and UI layers do not write SQLite directly.
- Commands are idempotent; state and outbox events commit atomically.
- UI state must come from protocol queries/events, never simulated success.
- Use executable + argument arrays, never shell command interpolation.
- Preserve unrelated changes. Each agent owns only its assigned paths.
- Add tests for state transitions, schemas, recovery, and error paths.
- Do not add secrets, hardcoded provider pricing, remote wildcard binding, or direct preview ports.

Run the narrowest relevant checks during development, then the root verification commands before handoff.

