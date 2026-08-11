# Agent Adapter Contract

## 1. Boundary

An adapter translates between Foundry’s provider-neutral supervisor and one coding-agent interface. Adapters do not create tasks, choose worktrees, grant capabilities, compile context, run verification, merge code, or write domain tables.

Initial adapters:

- `ClaudeCodeAdapter`
- `CodexAdapter`
- `GeminiCliAdapter`
- `OpenCodeAdapter`
- `GenericCliAdapter`
- `FixtureAdapter` for deterministic tests

Provider CLIs are external dependencies discovered at runtime. Version/capability detection is mandatory.

## 2. Interface

Conceptual Rust contract:

```rust
#[async_trait]
pub trait AgentAdapter: Send + Sync {
    fn kind(&self) -> AdapterKind;
    async fn probe(&self, installation: &InstallationRef) -> Result<AdapterProbe>;
    async fn prepare(&self, request: PrepareRequest) -> Result<PreparedInvocation>;
    async fn spawn(&self, invocation: PreparedInvocation, io: AdapterIo) -> Result<SpawnedAgent>;
    async fn send(&self, handle: &RunHandle, input: AgentInput) -> Result<InputReceipt>;
    async fn pause(&self, handle: &RunHandle) -> Result<ControlReceipt>;
    async fn resume(&self, handle: &RunHandle) -> Result<ControlReceipt>;
    async fn cancel(&self, handle: &RunHandle, mode: CancelMode) -> Result<ControlReceipt>;
    async fn inspect(&self, handle: &RunHandle) -> Result<ObservedAgentState>;
    async fn recover(&self, record: RecoveryRecord) -> Result<RecoveryOutcome>;
}
```

`prepare` is pure with respect to process launch: it validates version/capabilities and produces executable path, argument vector, working directory, redacted environment plan, parser selection, and declared resource needs. Only the supervisor spawns processes.

## 3. Required request data

`PrepareRequest` includes:

- run/task/reality identifiers;
- canonical managed worktree path;
- immutable context artifact and manifest;
- provider profile/model selection;
- capability lease references;
- allowed tool/network/filesystem scope;
- noninteractive/approval policy;
- resource limits and timeouts;
- prior provider session reference when resuming;
- client-safe environment reference names, never secret values.

Adapters may reject unsupported combinations with `ADAPTER_CAPABILITY_UNSUPPORTED`. They may not silently weaken isolation or switch to a different provider/model.

## 4. Capability descriptor

Probe returns:

```json
{
  "adapterKind": "codex",
  "adapterVersion": "1.0.0",
  "providerVersion": "x.y.z",
  "protocolMode": "jsonl",
  "capabilities": {
    "streamStructuredEvents": true,
    "sendMessage": true,
    "pauseResume": false,
    "cancel": true,
    "resumeProviderSession": true,
    "reportUsage": true,
    "requestUserInput": true,
    "declareToolCalls": true
  },
  "limitations": []
}
```

Capabilities are cached by executable fingerprint + provider version, then re-probed when either changes.

## 5. Normalized event stream

Adapters emit ordered `AdapterEvent` values with run-local sequence:

```text
session.started
assistant.message.delta
assistant.message.completed
plan.updated
tool.requested
tool.started
tool.output
tool.completed
file.observed
approval.requested
user_input.requested
usage.updated
warning
provider.error
session.completed
```

The supervisor converts these to durable Foundry events/artifacts. If only PTY text exists, the adapter emits `tool.output`/`assistant.message.delta` with `confidence: unstructured`; it must not fabricate tool/file semantics from brittle text parsing.

Each normalized event carries provider timestamp if available, recorded timestamp, provider reference, parser version, and redaction result. Unknown provider events become opaque artifacts plus `warning`, preserving forward compatibility.

## 6. Input contract

Inputs are typed:

- `UserMessage { contentArtifactId }`
- `ApprovalDecision { requestId, decision, leaseId? }`
- `QuestionAnswer { requestId, contentArtifactId }`
- `Interrupt { reason }`

Adapter must acknowledge whether accepted, queued, unsupported, or rejected due to provider state. Sending text to a PTY without proving the expected prompt/state is forbidden.

## 7. Process and I/O rules

- Pass executable and arguments separately; never build a shell command string.
- Working directory must equal the managed reality path after canonicalization.
- Environment starts from an allowlist. Secret broker injects values directly into the child only when leased.
- Capture stdout/stderr separately when provider supports it; PTY mode is explicit.
- Bound in-memory buffers; stream full output to artifacts with redaction.
- Record executable identity and provider version.
- No adapter may bind a network listener or expose a port without a separate declared capability.
- Cancellation escalation is supervisor-owned and time-bounded.

## 8. Completion semantics

Adapter completion returns:

```json
{
  "kind": "normal|cancelled|crashed|protocol_error|lost",
  "providerStatus": "...",
  "exitCode": 0,
  "providerSessionRef": "opaque",
  "usage": {"inputTokens": 0, "outputTokens": 0, "estimatedUsd": null},
  "finalMessageArtifactId": "art_..."
}
```

`normal` means the provider stopped normally. The supervisor then observes Git state and moves the task toward verification. It never equates a provider’s “done” message with correct code.

## 9. Recovery

On control-plane restart, `recover` receives recorded process identity and provider session reference. Outcomes:

- `reattached`: exact live process identity verified and safe I/O channel restored;
- `session_resumable`: process is gone but provider session can start a new attempt;
- `terminated`: confirmed ended, with recoverable exit evidence;
- `ambiguous`: identity cannot be proven; do not signal or adopt it;
- `unsupported`.

Ambiguous processes are surfaced for manual cleanup. Foundry never kills a PID based only on a stale number.

## 10. Provider configuration

Profiles specify adapter kind, executable reference, model alias, provider-specific options allowlist, timeouts, and secret references. Model IDs and pricing are configuration obtained from provider metadata or user settings, stamped with source time. Cost is always labeled actual/provider-reported or estimated.

## 11. Forbidden shortcuts

- one giant adapter with provider `if/else` branches;
- parsing colored terminal prose when structured output exists;
- provider-specific fields in core `Task`/`Reality` schemas;
- direct database writes from adapters;
- auto-approval of provider permission prompts;
- sending the full repository as context;
- treating provider session IDs as Foundry run IDs;
- silently falling back to simulated output in production UI.

## 12. Adapter conformance suite

Every adapter runs the same black-box suite:

1. probe missing, supported, and unsupported versions;
2. verify argument vector, directory, environment redaction, and capabilities;
3. stream fragmented/malformed/unknown provider frames;
4. enforce ordered run-local events and bounded buffers;
5. send message/input in valid and invalid states;
6. cancel graceful and forced fixture runs;
7. report normal/crash/protocol-error distinctly;
8. restart/recovery outcomes;
9. demonstrate no domain, Git, or database ownership;
10. golden transcript redaction with canary secrets.
