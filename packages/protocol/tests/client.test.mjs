import assert from "node:assert/strict";
import test from "node:test";
import { ContiguousEventProjector, FoundryProtocolClient, FoundryProtocolError } from "../dist/index.js";

test("command preserves idempotency envelope and uses the named endpoint", async () => {
  const calls = [];
  const client = new FoundryProtocolClient({
    baseUrl: "http://127.0.0.1:4317/",
    getAccessToken: () => "test-token",
    fetch: async (url, init) => {
      calls.push({ url, init });
      return Response.json({ commandId: "cmd_1", status: "accepted", operationId: "op_1", acceptedSequence: 1, correlationId: "cor_1" }, { status: 202 });
    },
  });
  const envelope = { protocolVersion: "1.0", commandId: "cmd_1", idempotencyKey: "desktop-1", payload: {} };
  const result = await client.command("project.register", envelope);
  assert.equal(result.status, "accepted");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "http://127.0.0.1:4317/v1/commands/project.register");
  assert.deepEqual(JSON.parse(calls[0].init.body), envelope);
  assert.equal(new Headers(calls[0].init.headers).get("authorization"), "Bearer test-token");
});

test("typed server errors preserve stable machine-readable fields", async () => {
  const client = new FoundryProtocolClient({
    baseUrl: "http://127.0.0.1:4317",
    fetch: async () => Response.json({
      error: {
        code: "REVISION_CONFLICT",
        message: "The aggregate changed.",
        retryable: true,
        correlationId: "cor_conflict",
        details: { expectedRevision: 7, currentRevision: 8 },
      },
    }, { status: 409 }),
  });
  await assert.rejects(
    client.command("project.register", {}),
    (error) => error instanceof FoundryProtocolError && error.status === 409 && error.code === "REVISION_CONFLICT" && error.retryable,
  );
});

test("GET query encodes projection parameters without path interpolation", async () => {
  let calledUrl;
  const client = new FoundryProtocolClient({
    baseUrl: "http://127.0.0.1:4317",
    fetch: async (url) => {
      calledUrl = url;
      return Response.json({ data: {}, projectionVersion: 1, asOfSequence: 2, generatedAt: "2026-08-11T18:00:00Z" });
    },
  });
  await client.queryGet("workspace.dashboard", { workspaceId: "workspace with spaces" });
  assert.equal(calledUrl, "http://127.0.0.1:4317/v1/queries/workspace.dashboard?workspaceId=workspace+with+spaces");
});

test("event replay is exactly once at the contiguous projection boundary", () => {
  const applied = [];
  const projector = new ContiguousEventProjector(40, (event) => applied.push(event.sequence));
  assert.equal(projector.push({ sequence: 41 }), "applied");
  assert.equal(projector.push({ sequence: 41 }), "duplicate");
  assert.equal(projector.push({ sequence: 43 }), "gap");
  assert.equal(projector.lastSequence, 41);
  assert.equal(projector.push({ sequence: 42 }), "applied");
  assert.equal(projector.push({ sequence: 43 }), "applied");
  assert.deepEqual(applied, [41, 42, 43]);
});

test("unsupported base URL schemes are rejected", () => {
  assert.throws(() => new FoundryProtocolClient({ baseUrl: "file:///secrets" }), /HTTP or HTTPS/);
});
