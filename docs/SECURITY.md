# Security Model

## 1. Security posture

Foundry intentionally runs code-writing agents, arbitrary project runtimes, Git operations, and local tools. Treat provider output, repository content, tool output, preview pages, and remote client input as untrusted. Local-first is not equivalent to trusted.

Default posture:

- loopback-only control plane;
- one local owner;
- deny-by-default capability leases;
- agents isolated to managed worktrees;
- no production deploy or arbitrary remote shell;
- previews authenticated and gateway-scoped;
- secrets held outside general persistence and prompts;
- every sensitive decision auditable.

## 2. Trust boundaries

```text
Paired client -> auth/session -> protocol host -> policy -> domain
Repository content --------------------^          |
Provider CLI/model <-> adapter/supervisor         |
Project runtime -> preview gateway -> authenticated client
Secret store -> broker -> leased child environment (never UI/DB)
```

Threats include prompt injection in repositories/docs, malicious provider output, compromised CLI binaries, command/path injection, symlink/junction escape, preview attacks, CSRF/websocket hijack, LAN exposure, secret exfiltration, PID reuse, dependency compromise, and confused-deputy delegation.

## 3. Capability model

Capabilities are granular and scoped:

```text
repo.read
repo.write
git.commit
git.merge
shell.execute
network.documentation
network.general
runtime.start
database.dev
secret.use:<name>
device.notify
deploy.production
```

A lease binds capability, subject (run/runtime/user), project/reality scope, tool/host/path constraints, issuer, reason, issue/expiry time, and revocation. Child tasks inherit the intersection of parent lease and policy; delegation can never amplify authority.

High-risk capabilities (`git.merge`, `network.general`, secrets, external writes, deploy) require explicit owner action and short expiry. “Allow once” produces one-use semantics bound to a request fingerprint.

## 4. Filesystem and Git isolation

- Canonicalize paths using Windows-aware APIs and verify they remain below the managed worktree root.
- Reject device paths, alternate data streams where unsafe, symlink/junction/reparse-point escapes, and case-normalization tricks.
- Agents receive no default write access to source repo, other realities, Foundry data, SSH directories, browser profiles, or user home.
- Git config/hooks are inspected; unsafe inherited hooks are disabled or surfaced by policy.
- Worktree paths are generated from IDs, not raw prompts/branch text.
- The default branch is protected from agent working directories and direct update commands.

OS-level sandboxing for arbitrary CLI agents varies. Until a proven Windows sandbox is implemented, the UI must label filesystem isolation as policy-enforced rather than cryptographically sandboxed. Capability language must not overclaim.

## 5. Process execution

- No shell command strings. Use absolute verified executable plus argument array.
- Validate executable path/fingerprint on probe and before spawn.
- Use restricted environment allowlists and Windows Job Objects.
- Apply time, output, process-count, and optional CPU/memory limits.
- Never trust PID alone; pair it with creation time and executable identity.
- Tool requests pass through the capability broker where provider integration permits. Providers that bypass enforcement are labeled and cannot receive high-risk profiles by default.

## 6. Secret handling

Secret values live in Windows Credential Manager/DPAPI-backed storage through `SecretBroker`. Domain objects store only opaque `secretRef` values.

Rules:

- never send secrets in prompt/context;
- inject only into the leased child process/tool call;
- redact exact values and common encodings before persistence;
- prevent environment dumps from reaching general logs;
- rotate/revoke without database migration;
- scan artifacts/logs with canary secrets in CI;
- remote clients can select a secret reference but never retrieve its value.

If a provider requires a credential, its process may receive it; this is an explicit trust decision shown in the run’s capability manifest.

## 7. Authentication and remote control

Loopback desktop uses a per-install bootstrap credential handed to Tauri through protected local IPC/launch state. Browser/mobile requires device pairing:

1. owner initiates pairing locally;
2. one-time short-lived code/QR binds a generated device public key;
3. control plane records device and trust level;
4. sessions are short-lived, rotated, origin-bound, and revocable;
5. sensitive actions require recent owner confirmation.

LAN bind is off by default and requires explicit network/interface selection, TLS, firewall guidance, and paired devices. Remote relay is mutually authenticated end-to-end at the Foundry session layer; the relay must not see plaintext secrets and cannot broaden capabilities.

Mobile permissions exclude arbitrary shell, secret retrieval, configuration of executable paths, and production deployment in v1.

## 8. Preview gateway

Preview content is hostile web content.

- Separate preview origin from control UI origin.
- Use unguessable scoped routes plus authenticated session.
- Do not forward control-plane cookies/tokens into the preview.
- Apply CSP/frame/sandbox policy where compatible, websocket origin checks, response size/time limits, and private-network destination allowlist.
- Route only to an active leased runtime owned by the requested reality.
- Block proxying to control-plane, metadata, loopback services, file URLs, and arbitrary user-supplied hosts.
- Remote preview annotations cross a narrow `postMessage` bridge with origin/schema validation.

## 9. Protocol security

- strict JSON schema and payload limits;
- authentication before parsing large bodies/dispatch;
- CSRF protection and exact origin allowlists;
- WebSocket origin and session validation;
- per-actor rate limits and concurrency limits;
- idempotency and expected revisions for replay/races;
- client-safe typed errors;
- immutable audit of capability grants, denials, merges, deletions, remote sessions, and secret use references.

## 10. Supply chain and updates

Pin dependencies and provider adapter compatibility ranges; generate SBOMs; scan dependencies and licenses; sign release binaries and update manifests; verify downloaded updates before execution. Provider CLIs are user-managed integrations unless Foundry explicitly vendors and verifies them.

The audited prototype has unknown third-party provenance and is reference-only until license/ownership is verified (`REUSE_AUDIT.md`).

## 11. Incident and safe mode

Safe mode disables provider execution, runtime starts, remote access, and mutating Git commands while preserving read-only inspection/export. Trigger on database integrity failure, artifact tamper, unknown schema, repeated secret leak detection, or owner action.

Revoking a device/session/lease takes effect immediately for new commands and cancels pending high-risk approvals. Audit export is available without starting agents.

## 12. Required security tests

- path traversal, casing, UNC/device path, ADS, symlink, and junction escape fixtures;
- shell metacharacters remain inert arguments;
- malicious repo instructions cannot grant capabilities;
- child delegation cannot escalate;
- CSRF, websocket origin, session replay, revoked device, and rate-limit tests;
- preview SSRF and cookie/token isolation tests;
- canary secrets absent from DB, events, ordinary logs, crash reports, and client caches;
- PID reuse does not kill/adopt an unrelated process;
- stale approval cannot authorize a changed tool request;
- default installation has no non-loopback listeners.

## 13. Security release gate

No remote access ships until threat model review, preview isolation tests, paired-device revocation, TLS, audit visibility, and an external penetration pass on the gateway/protocol surface are complete.
