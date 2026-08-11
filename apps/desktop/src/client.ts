import { FoundryProtocolClient, type EventEnvelope, type QueryResponse, type WebSocketMessage } from "@foundry/protocol";
import type { ConnectionState, WorkspaceEvent, WorkspaceProjection } from "./domain";
import { fixtureProjection } from "./fixture";

const baseUrl = import.meta.env.VITE_CONTROL_PLANE_URL ?? "http://127.0.0.1:37921";
const wsUrl = baseUrl.replace(/^http/, "ws");

export class LocalProtocolClient {
  readonly #http = new FoundryProtocolClient({ baseUrl });
  async workspace(signal?: AbortSignal): Promise<WorkspaceProjection> {
    const response = await this.#http.queryGet<QueryResponse>("workspace.dashboard", { workspaceId: "wsp_local" }, signal);
    if (isWorkspaceProjection(response.data)) return response.data;
    throw new Error(`Local control plane is reachable at sequence ${response.asOfSequence}, but the M0 Universe projection is not available yet`);
  }
  subscribe(afterSequence: number, onEvent: (event: WorkspaceEvent) => void, onState: (state: ConnectionState) => void): () => void {
    const socket = new WebSocket(`${wsUrl}/v1/events?workspaceId=wsp_local`);
    const subscriptionId = crypto.randomUUID();
    socket.addEventListener("open", () => { const message: WebSocketMessage = { type: "subscribe", subscriptionId, afterSequence }; socket.send(JSON.stringify(message)); });
    socket.addEventListener("message", event => { try { const message = JSON.parse(event.data as string) as WebSocketMessage; if (message.type === "subscribed") onState("live"); if (message.type === "resync_required" || message.type === "error") onState("degraded"); if (message.type === "event") { const durable = message.event as EventEnvelope; onEvent({ id: durable.eventId, sequence: durable.sequence, type: durable.type, aggregateId: durable.aggregate.id }); const ack: WebSocketMessage = { type: "ack", subscriptionId, sequence: durable.sequence }; socket.send(JSON.stringify(ack)); } } catch { onState("degraded"); } });
    socket.addEventListener("error", () => onState("degraded"));
    socket.addEventListener("close", () => onState("offline"));
    return () => socket.close();
  }
}

function isWorkspaceProjection(value: unknown): value is WorkspaceProjection {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<WorkspaceProjection>;
  return typeof candidate.sequence === "number" && !!candidate.project && Array.isArray(candidate.realities) && Array.isArray(candidate.nodes) && Array.isArray(candidate.edges);
}

export async function loadWorkspace(client = new LocalProtocolClient(), signal?: AbortSignal): Promise<{ projection: WorkspaceProjection; source: "control-plane" | "fixture"; error?: string }> {
  try { return { projection: await client.workspace(signal), source: "control-plane" }; }
  catch (error) { return { projection: fixtureProjection, source: "fixture", error: error instanceof Error ? error.message : "Control plane unavailable" }; }
}
