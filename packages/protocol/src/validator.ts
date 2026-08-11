import { Ajv2020, type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";

export interface SchemaDocument {
  readonly $id?: string;
  readonly title?: string;
  readonly [key: string]: unknown;
}

export class ProtocolValidationError extends Error {
  readonly errors: readonly ErrorObject[];

  constructor(schemaId: string, errors: readonly ErrorObject[]) {
    super(`Payload does not match protocol schema ${schemaId}`);
    this.name = "ProtocolValidationError";
    this.errors = errors;
  }
}

export class ProtocolValidator {
  readonly #ajv: Ajv2020;
  readonly #validators = new Map<string, ValidateFunction>();

  constructor(schemas: readonly SchemaDocument[]) {
    this.#ajv = new Ajv2020({ allErrors: true, strict: true, validateFormats: true });
    this.#ajv.addFormat("date-time", {
      type: "string",
      validate: (value: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && !Number.isNaN(Date.parse(value)),
    });
    const ids = new Set<string>();
    for (const schema of schemas) {
      const id = schema.$id;
      if (!id) throw new Error("Every protocol schema must declare a stable $id");
      if (ids.has(id)) throw new Error(`Duplicate protocol schema id: ${id}`);
      ids.add(id);
      this.#ajv.addSchema(schema, id);
    }
    for (const schema of schemas) {
      const id = schema.$id!;
      const validator = this.#ajv.getSchema(id);
      if (!validator) throw new Error(`Protocol schema did not compile: ${id}`);
      this.#validators.set(id, validator);
    }
  }

  validate<T>(schemaId: string, value: unknown): T {
    const validator = this.#validators.get(schemaId);
    if (!validator) throw new Error(`Unknown protocol schema: ${schemaId}`);
    if (!validator(value)) throw new ProtocolValidationError(schemaId, validator.errors ?? []);
    return value as T;
  }
}
