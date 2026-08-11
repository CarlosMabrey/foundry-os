export type JsonObject = Record<string, unknown>;

export interface FoundryErrorBody {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly retryable: boolean;
    readonly correlationId: string;
    readonly details?: JsonObject;
  };
}

export class FoundryProtocolError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;
  readonly correlationId: string;
  readonly details: JsonObject | undefined;

  constructor(status: number, body: FoundryErrorBody) {
    super(body.error.message);
    this.name = "FoundryProtocolError";
    this.status = status;
    this.code = body.error.code;
    this.retryable = body.error.retryable;
    this.correlationId = body.error.correlationId;
    this.details = body.error.details;
  }
}

export interface ProtocolClientOptions {
  readonly baseUrl: string;
  readonly fetch?: typeof globalThis.fetch;
  readonly getAccessToken?: () => string | undefined | Promise<string | undefined>;
}

function isErrorBody(value: unknown): value is FoundryErrorBody {
  if (!value || typeof value !== "object" || !("error" in value)) return false;
  const error = (value as { error?: unknown }).error;
  return !!error && typeof error === "object" &&
    typeof (error as JsonObject).code === "string" &&
    typeof (error as JsonObject).message === "string" &&
    typeof (error as JsonObject).retryable === "boolean" &&
    typeof (error as JsonObject).correlationId === "string";
}

export class FoundryProtocolClient {
  readonly #baseUrl: string;
  readonly #fetch: typeof globalThis.fetch;
  readonly #getAccessToken: (() => string | undefined | Promise<string | undefined>) | undefined;

  constructor(options: ProtocolClientOptions) {
    const url = new URL(options.baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Foundry protocol base URL must use HTTP or HTTPS");
    }
    this.#baseUrl = url.toString().replace(/\/$/, "");
    // Browsers require built-in fetch to be called with the global object as its
    // receiver. Binding here keeps the default client portable while injected
    // test/server fetch implementations remain untouched.
    this.#fetch = options.fetch ?? globalThis.fetch.bind(globalThis);
    this.#getAccessToken = options.getAccessToken;
  }

  command<TResponse>(name: string, envelope: JsonObject, signal?: AbortSignal): Promise<TResponse> {
    return this.#request<TResponse>(`/v1/commands/${encodeURIComponent(name)}`, {
      method: "POST",
      body: JSON.stringify(envelope),
      ...(signal ? { signal } : {}),
    });
  }

  query<TResponse>(name: string, input?: JsonObject, signal?: AbortSignal): Promise<TResponse> {
    return this.#request<TResponse>(`/v1/queries/${encodeURIComponent(name)}`, {
      method: "POST",
      body: JSON.stringify(input ?? {}),
      ...(signal ? { signal } : {}),
    });
  }

  queryGet<TResponse>(name: string, parameters: Readonly<Record<string, string | number | boolean>>, signal?: AbortSignal): Promise<TResponse> {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(parameters)) search.set(key, String(value));
    const suffix = search.size > 0 ? `?${search.toString()}` : "";
    return this.#request<TResponse>(`/v1/queries/${encodeURIComponent(name)}${suffix}`, {
      method: "GET",
      ...(signal ? { signal } : {}),
    });
  }

  async #request<TResponse>(path: string, init: RequestInit): Promise<TResponse> {
    const token = await this.#getAccessToken?.();
    const headers = new Headers({ accept: "application/json", "content-type": "application/json" });
    if (token) headers.set("authorization", `Bearer ${token}`);
    const response = await this.#fetch(`${this.#baseUrl}${path}`, { ...init, headers });
    const body: unknown = await response.json().catch(() => undefined);
    if (!response.ok) {
      if (isErrorBody(body)) throw new FoundryProtocolError(response.status, body);
      throw new Error(`Foundry protocol returned HTTP ${response.status} without a valid client-safe error`);
    }
    return body as TResponse;
  }
}

export interface SequencedEvent {
  readonly sequence: number;
}

/** Applies replay/live events once and only in contiguous sequence order. */
export class ContiguousEventProjector<TEvent extends SequencedEvent> {
  #lastSequence: number;
  readonly #apply: (event: TEvent) => void;

  constructor(afterSequence: number, apply: (event: TEvent) => void) {
    if (!Number.isSafeInteger(afterSequence) || afterSequence < 0) throw new Error("afterSequence must be a non-negative safe integer");
    this.#lastSequence = afterSequence;
    this.#apply = apply;
  }

  get lastSequence(): number { return this.#lastSequence; }

  push(event: TEvent): "applied" | "duplicate" | "gap" {
    if (!Number.isSafeInteger(event.sequence) || event.sequence < 1) throw new Error("event sequence must be a positive safe integer");
    if (event.sequence <= this.#lastSequence) return "duplicate";
    if (event.sequence !== this.#lastSequence + 1) return "gap";
    this.#apply(event);
    this.#lastSequence = event.sequence;
    return "applied";
  }
}
