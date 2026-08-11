// GENERATED FILE. DO NOT EDIT.

// Run `npm run generate --workspace @foundry/protocol` after changing schemas.

export const protocolSchemaManifest = [
  {
    "name": "CommandEnvelope",
    "path": "schemas/protocol/v1/command-envelope.schema.json",
    "sha256": "552f4e60bdd949c0458c428fc20b455df0be8f658b8111451bd682fdce0f5179"
  },
  {
    "name": "CommandOutcome",
    "path": "schemas/protocol/v1/command-outcome.schema.json",
    "sha256": "c3c91bf27b77d4770415f27f9e0985f6a601cf9a40ddb02026755b7d3d85d603"
  },
  {
    "name": "DashboardProjection",
    "path": "schemas/protocol/v1/dashboard-projection.schema.json",
    "sha256": "27a62122332d5456de8c38308d6df2ddab39dab7e895898ef58a929ab859f00d"
  },
  {
    "name": "ErrorEnvelope",
    "path": "schemas/protocol/v1/error-envelope.schema.json",
    "sha256": "8030f9ffea2e151ca5ba6128d03341b26087ddc2a9489c41a85182fc49bfd94f"
  },
  {
    "name": "EventEnvelope",
    "path": "schemas/protocol/v1/event-envelope.schema.json",
    "sha256": "9176ed4d42580aca4e239940cfd2b2b33042dea8a1e6f06e3fd4fffdd65960b7"
  },
  {
    "name": "FixtureIncrement",
    "path": "schemas/protocol/v1/fixture-increment.schema.json",
    "sha256": "4e21380e08eb477cbc3660c7685f4608827dcad7a31345d545acf76950ebe9e2"
  },
  {
    "name": "QueryResponse",
    "path": "schemas/protocol/v1/query-response.schema.json",
    "sha256": "d23c48a5b72b0bddc99c62e0c92811d72989588c6c239a27a9765d2f2a2a7253"
  },
  {
    "name": "WebSocketMessage",
    "path": "schemas/protocol/v1/websocket-message.schema.json",
    "sha256": "77e9eb3aa5644b290a8a183e35c4988effcf8a136a7ffc9208403c5cef12fc3e"
  }
] as const;

// Source: schemas/protocol/v1/command-envelope.schema.json
export namespace CommandEnvelopeSchema {
  export interface CommandEnvelope {
    protocolVersion: "1.0";
    commandId: string;
    idempotencyKey: string;
    actor: Actor;
    workspaceId: string;
    expectedRevision?: number;
    sentAt: string;
    payload: unknown;
    [k: string]: unknown;
  }
  /**
   * This interface was referenced by `CommandEnvelope`'s JSON-Schema
   * via the `definition` "actor".
   */
  export interface Actor {
    type: string;
    id: string;
    sessionId?: string;
    [k: string]: unknown;
  }
}
export type CommandEnvelope = CommandEnvelopeSchema.CommandEnvelope;

// Source: schemas/protocol/v1/command-outcome.schema.json
export namespace CommandOutcomeSchema {
  export interface CommandOutcome {
    commandId: string;
    status: "accepted" | "completed";
    operationId?: string;
    acceptedSequence: number;
    correlationId: string;
    result?: unknown;
    [k: string]: unknown;
  }
}
export type CommandOutcome = CommandOutcomeSchema.CommandOutcome;

// Source: schemas/protocol/v1/dashboard-projection.schema.json
export namespace DashboardProjectionSchema {
  export interface DashboardProjection {
    workspaceId: string;
    fixtureValue: number;
    revision: number;
    [k: string]: unknown;
  }
}
export type DashboardProjection = DashboardProjectionSchema.DashboardProjection;

// Source: schemas/protocol/v1/error-envelope.schema.json
export namespace ErrorEnvelopeSchema {
  export interface ErrorEnvelope {
    error: {
      code:
        | "VALIDATION_FAILED"
        | "AUTHENTICATION_REQUIRED"
        | "CAPABILITY_DENIED"
        | "REVISION_CONFLICT"
        | "INVALID_STATE_TRANSITION"
        | "NOT_FOUND"
        | "PROVIDER_UNAVAILABLE"
        | "ADAPTER_CAPABILITY_UNSUPPORTED"
        | "WORKTREE_DIRTY"
        | "WORKTREE_CONFLICT"
        | "RUNTIME_UNHEALTHY"
        | "VERIFICATION_FAILED"
        | "VERIFICATION_STALE"
        | "INDEX_STALE"
        | "RATE_LIMITED"
        | "OPERATION_IN_PROGRESS"
        | "INTERNAL_ERROR";
      message: string;
      retryable: boolean;
      correlationId: string;
      details?: unknown;
      [k: string]: unknown;
    };
    [k: string]: unknown;
  }
}
export type ErrorEnvelope = ErrorEnvelopeSchema.ErrorEnvelope;

// Source: schemas/protocol/v1/event-envelope.schema.json
export namespace EventEnvelopeSchema {
  export interface EventEnvelope {
    protocolVersion: "1.0";
    eventId: string;
    sequence: number;
    type: string;
    occurredAt: string;
    recordedAt: string;
    workspaceId: string;
    projectId?: string;
    correlationId: string;
    causationId: string;
    actor: {
      type: string;
      id: string;
      sessionId?: string;
      [k: string]: unknown;
    };
    aggregate: {
      type: string;
      id: string;
      revision: number;
      [k: string]: unknown;
    };
    data: unknown;
    redaction: string;
    [k: string]: unknown;
  }
}
export type EventEnvelope = EventEnvelopeSchema.EventEnvelope;

// Source: schemas/protocol/v1/fixture-increment.schema.json
export namespace FixtureIncrementSchema {
  export interface FixtureIncrement {
    amount: number;
  }
}
export type FixtureIncrement = FixtureIncrementSchema.FixtureIncrement;

// Source: schemas/protocol/v1/query-response.schema.json
export namespace QueryResponseSchema {
  export interface QueryResponse {
    data: unknown;
    projectionVersion: number;
    asOfSequence: number;
    generatedAt: string;
    [k: string]: unknown;
  }
}
export type QueryResponse = QueryResponseSchema.QueryResponse;

// Source: schemas/protocol/v1/websocket-message.schema.json
export namespace WebSocketMessageSchema {
  export type WebSocketMessage =
    | {
        type: "subscribe";
        subscriptionId: string;
        afterSequence: number;
        filters?: Filters;
        [k: string]: unknown;
      }
    | {
        type: "ack";
        subscriptionId: string;
        sequence: number;
        [k: string]: unknown;
      }
    | {
        type: "subscribed";
        subscriptionId: string;
        afterSequence: number;
        [k: string]: unknown;
      }
    | {
        type: "event";
        subscriptionId: string;
        event: EventEnvelope;
        [k: string]: unknown;
      }
    | {
        type: "resync_required";
        subscriptionId: string;
        oldestAvailableSequence: number;
        [k: string]: unknown;
      }
    | {
        type: "error";
        error: {
          code: string;
          message: string;
          retryable: boolean;
          correlationId: string;
          details?: unknown;
          [k: string]: unknown;
        };
        [k: string]: unknown;
      };
  
  export interface Filters {
    projectIds?: string[];
    eventPrefixes?: string[];
    [k: string]: unknown;
  }
  export interface EventEnvelope {
    protocolVersion: "1.0";
    eventId: string;
    sequence: number;
    type: string;
    occurredAt: string;
    recordedAt: string;
    workspaceId: string;
    projectId?: string;
    correlationId: string;
    causationId: string;
    actor: {
      type: string;
      id: string;
      sessionId?: string;
      [k: string]: unknown;
    };
    aggregate: {
      type: string;
      id: string;
      revision: number;
      [k: string]: unknown;
    };
    data: unknown;
    redaction: string;
    [k: string]: unknown;
  }
}
export type WebSocketMessage = WebSocketMessageSchema.WebSocketMessage;

