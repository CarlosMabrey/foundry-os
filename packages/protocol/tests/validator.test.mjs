import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { ProtocolValidationError, ProtocolValidator } from "../dist/index.js";

const schemaRoot = resolve(import.meta.dirname, "../../../schemas/protocol/v1");
const schemaFiles = (await readdir(schemaRoot)).filter((name) => name.endsWith(".schema.json")).sort();
const schemas = await Promise.all(schemaFiles.map(async (name) => JSON.parse(await readFile(resolve(schemaRoot, name), "utf8"))));
const validator = new ProtocolValidator(schemas);
const id = (name) => `https://foundry.local/schemas/protocol/v1/${name}.schema.json`;
const fixture = async (name) => JSON.parse(await readFile(resolve(schemaRoot, "examples", name), "utf8"));

test("golden command fixture matches both envelope and payload schemas", async () => {
  const command = await fixture("fixture-increment.command.json");
  assert.equal(validator.validate(id("command-envelope"), command), command);
  assert.equal(validator.validate(id("fixture-increment"), command.payload), command.payload);
});

test("golden outcome, event, error, and query fixtures validate", async () => {
  const cases = [
    ["command-outcome", "fixture-increment.outcome.json"],
    ["event-envelope", "fixture-increment.event.json"],
    ["error-envelope", "revision-conflict.error.json"],
    ["query-response", "dashboard.query-response.json"],
  ];
  for (const [schema, example] of cases) {
    const value = await fixture(example);
    assert.equal(validator.validate(id(schema), value), value);
  }
});

test("malformed and out-of-range commands fail before dispatch", async () => {
  const command = await fixture("fixture-increment.command.json");
  assert.throws(
    () => validator.validate(id("command-envelope"), { ...command, protocolVersion: "2.0" }),
    (error) => error instanceof ProtocolValidationError && error.errors.length > 0,
  );
  assert.throws(
    () => validator.validate(id("fixture-increment"), { amount: 1001 }),
    (error) => error instanceof ProtocolValidationError && error.errors.some((entry) => entry.keyword === "maximum"),
  );
});

test("unknown schema ids fail closed", () => {
  assert.throws(() => validator.validate("https://foundry.local/unknown", {}), /Unknown protocol schema/);
});
