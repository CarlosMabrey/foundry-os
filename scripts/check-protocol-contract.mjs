import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { relative, resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "..");
const schemaRoot = resolve(repositoryRoot, "schemas/protocol/v1");

async function filesBelow(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? filesBelow(path) : [path];
  }));
  return files.flat().sort();
}

const files = (await filesBelow(schemaRoot)).filter((path) => path.endsWith(".schema.json"));
assert.ok(files.length > 0, "schemas/protocol/v1 must contain authoritative *.schema.json files");

const ids = new Set();
for (const path of files) {
  const schema = JSON.parse(await readFile(path, "utf8"));
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema", `${relative(repositoryRoot, path)} must use JSON Schema 2020-12`);
  assert.equal(typeof schema.$id, "string", `${relative(repositoryRoot, path)} must declare $id`);
  assert.match(schema.$id, /\/protocol\/v1\//, `${relative(repositoryRoot, path)} $id must be versioned under protocol/v1`);
  assert.ok(!ids.has(schema.$id), `duplicate schema $id: ${schema.$id}`);
  ids.add(schema.$id);
  assert.equal(typeof schema.title, "string", `${relative(repositoryRoot, path)} must declare a title for generated types`);
}

console.log(`Protocol contract structure OK (${files.length} schemas, ${ids.size} stable ids).`);
