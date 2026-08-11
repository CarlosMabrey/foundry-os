# Runtime and Preview Specification

## 1. Purpose

The runtime subsystem makes every reality executable and safely viewable. It detects project targets, assigns isolated resources, supervises processes independently from the UI, and exposes previews only through the authenticated gateway.

## 2. Runtime target

A target is project configuration, not a running process:

```text
id, projectId, name, driverKind
workingDirectory, command[], environmentRefs
portBindings[], healthCheck, readinessTimeout
installPolicy, beforeStart[], verificationHints
```

Detected targets are proposals until confirmed. `.foundry/runtime.json` may export portable project intent; user-specific paths/secrets remain outside Git.

Initial drivers: Vite, Next.js, generic Node, static site, Python, FastAPI, Flask. Tauri/Electron desktop-app preview is explicitly later and must not pretend to be an iframe target.

## 3. Detection order

1. explicit Foundry project configuration;
2. package/workspace scripts and known framework files;
3. conventional manifests (`package.json`, `pyproject.toml`, etc.);
4. safe bounded heuristic proposal;
5. manual target.

Detection never executes package scripts. It returns evidence, confidence, proposed command, directory, ports, health check, and risks for confirmation.

## 4. Runtime lifecycle

```text
requested -> preparing -> starting -> ready -> healthy
starting|ready|healthy -> unhealthy
healthy|unhealthy -> stopping -> stopped
starting|healthy|unhealthy -> crashed
preparing|starting -> failed
crashed|failed|stopped -> requested (new instance)
```

`ready` means the listener/process is reachable. `healthy` means the configured application-level check passes. The two are distinct.

## 5. Start saga

1. Validate reality and target; observe worktree HEAD.
2. Acquire target-instance and port leases.
3. Resolve executable/arguments and a redacted environment.
4. Persist desired runtime and `runtime.preparing`.
5. Optionally run a declared dependency-install operation under separate policy/evidence.
6. Spawn through supervisor/Job Object.
7. Stream redacted logs to an artifact and bounded live previews.
8. Wait for declared listener/readiness pattern.
9. Register gateway route only after ownership checks.
10. Poll health; emit `runtime.ready` then `runtime.healthy`.

Changing reality HEAD marks runtime `source_changed`; project policy chooses hot-reload observation, restart suggestion, or automatic restart. Foundry does not claim preview freshness without recording the served checkpoint.

## 6. Ports

Port allocation is centralized. A lease records protocol, local address, port, runtime ID, process identity, issue/release time, and route. Drivers receive assigned ports through documented arguments/environment. Hardcoded project ports must be overridden or collision-reported, never silently kill another listener.

Only loopback binding is allowed by default. If a framework insists on wildcard bind, gateway policy and firewall exposure must be validated and visibly warned.

## 7. Health checks

Supported checks:

- TCP listen;
- HTTP status/path with expected range/body pattern;
- log readiness pattern as supplementary evidence;
- composite check.

Checks have interval, timeout, success/failure thresholds, and startup grace. Health payloads are size-limited and redacted. The gateway route remains unavailable or marked degraded when health policy fails.

## 8. Preview gateway

Stable route:

```text
/preview/{projectId}/{realityId}/{runtimeId}/{path...}
```

The gateway authenticates the Foundry session, resolves an active runtime lease, verifies project/reality ownership, proxies HTTP and websockets, strips control-plane credentials, and applies destination/origin limits from `SECURITY.md`.

Preview and control UI use separate origins. Relative URLs and websocket upgrades are rewritten only through tested framework-specific behavior. Service workers are scoped to the preview origin and cannot control Foundry UI.

## 9. Screenshots and annotations

A screenshot records reality ID, runtime ID, served checkpoint, URL, viewport, device scale, capture time, health state, and artifact hash. An annotation adds coordinates, optional DOM selector/component identity from a narrow bridge, owner content, and screenshot reference. DOM bridge access is opt-in per preview and schema/origin validated.

## 10. Logs and terminal access

Runtime stdout/stderr is immutable artifact content with run-local byte offsets. UI tails bounded ranges. Interactive terminal is not part of the initial runtime contract; restart/stop/configuration are structured commands. Secrets are redacted before persistence.

## 11. Commands/events

Commands: `runtime.detect`, `runtimeTarget.confirm`, `runtime.start`, `runtime.stop`, `runtime.restart`, `runtime.captureScreenshot`, `preview.createAnnotation`.

Events: `runtime.preparing`, `runtime.process.started`, `runtime.ready`, `runtime.healthy`, `runtime.unhealthy`, `runtime.source_changed`, `runtime.crashed`, `runtime.stopping`, `runtime.stopped`, `runtime.failed`, `preview.route.registered`, `preview.screenshot.captured`, `preview.annotation.created`.

## 12. Acceptance gates

- Two realities run the same fixture app without port/path collision.
- UI termination does not stop runtime; control-plane restart reconciles it safely.
- Preview cannot proxy control-plane, arbitrary loopback, file, or metadata destinations.
- Websocket hot reload works through the gateway for Vite/Next fixtures.
- A stale screenshot is labeled with its actual checkpoint.
- Secret canaries do not appear in runtime artifacts or preview headers.
- Reduced/mobile clients can open the same authenticated preview without direct port access.
