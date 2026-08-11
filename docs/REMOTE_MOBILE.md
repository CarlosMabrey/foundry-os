# Remote and Mobile Control Specification

## 1. Role

Mobile is a paired command, preview, conversation, and review surface. It is not a miniature IDE or unrestricted remote terminal. Remote access is optional and off by default.

## 2. Mobile information architecture

Primary tabs:

```text
Projects | Agents | Reviews | Preview | Chat
```

The default screen prioritizes pending decisions, blocked runs, unhealthy runtimes, and recent completed work. Each review presents concise intent, semantic changes, fresh verification evidence, screenshot/preview, findings, conversation, and actions.

## 3. Pairing

1. Owner starts pairing from a local trusted desktop session.
2. Foundry displays a short-lived QR/code containing endpoint hint, nonce, and server identity—not a reusable bearer credential.
3. Mobile generates a device keypair and proves possession over authenticated key exchange.
4. Desktop shows device name/fingerprint and requested trust scope.
5. Owner confirms locally.
6. Control plane stores public key/device record and issues a short-lived session.

Pairing expires, is single-use, rate-limited, and audited. Device revoke immediately terminates sessions/subscriptions.

## 4. Transport phases

- Phase A: same-device/browser loopback development.
- Phase B: explicit LAN mode with selected interface, TLS, firewall guidance, and pairing.
- Phase C: outbound relay after DEC-002/security release gate.

Clients use the same versioned Foundry protocol. Relay is a transport and discovery service, not domain authority. End-to-end Foundry session encryption/authentication prevents relay capability escalation and plaintext content access.

## 5. Mobile capabilities

Allowed by default after pairing: project/read, task/run/read, preview/read, review/read, chat/message, agent pause/resume/cancel with confirmation, approval approve/revision/reject, fork proposal, notifications.

Denied in v1: arbitrary shell, secret retrieval, executable-path configuration, raw filesystem browsing, remote pairing of more devices, production deploy, security-policy expansion. Merge requires elevated device trust, fresh owner confirmation, exact HEAD evidence, and `git.merge` lease.

## 6. Preview

Mobile preview uses the authenticated gateway, responsive viewport presets, and isolated origin. Owner may interact, capture screenshot, annotate coordinates/DOM context, and send voice/text feedback. It never opens direct runtime ports.

## 7. Voice

Voice capture is explicit with visible recording/transcription state. Audio-handling route (local or provider), retention, and network transfer are shown before use. Transcript becomes an editable proposed message/command. Sensitive commands always show structured consequence preview before dispatch.

## 8. Notifications

Notification types: input required, permission requested, run completed/failed, runtime unhealthy, verification failed/passed, review required, merge result. Payloads contain minimal private data on lock screen. Tapping resolves current state; notifications are hints, never authority.

## 9. Offline and reconnect

Mobile caches only encrypted bounded projections and artifact thumbnails according to device trust. Offline actions queue only low-risk drafts/messages; approvals, merge, capability grants, and agent control require online fresh-state validation. Reconnect resumes events by sequence or performs projection resync.

## 10. Responsive contracts

At 390 × 844:

- no horizontal application scroll;
- one primary decision per screen;
- 44px targets and safe-area support;
- inspector becomes full-height sheet;
- graph defaults to selected neighborhood plus accessible list;
- preview can become full screen;
- critical actions remain separated from navigation gestures.

## 11. Commands/events

Commands: `device.pair.begin`, `device.pair.confirm`, `device.revoke`, `session.revoke`, `notification.preference.update`, plus scoped existing commands.

Events: `device.pair.requested`, `device.paired`, `device.revoked`, `remote.session.started`, `remote.session.ended`, `remote.command.denied`, `notification.sent`, `voice.transcription.proposed`.

## 12. Acceptance gates

- Full phone review journey works at 390 × 844 with keyboard/screen reader alternatives.
- Revoked device loses HTTP/WebSocket/preview access immediately.
- Offline stale approval/merge cannot execute on reconnect without revalidation.
- Relay/LAN loss does not affect local agent/runtime execution.
- Lock-screen notifications reveal no prompt/source/secret details.
- Mobile cannot invoke forbidden capabilities by crafted protocol request.
- Preview cookies/tokens remain isolated from control-plane credentials.
