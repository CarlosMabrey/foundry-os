import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { compileFromFile } from "json-schema-to-typescript";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = resolve(packageRoot, "../..");
const schemaRoot = resolve(repositoryRoot, "schemas/protocol/v1");
const outputFile = resolve(packageRoot, "src/generated.ts");
const check = process.argv.includes("--check");

async function findSchemas(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return findSchemas(path);
    return entry.isFile() && entry.name.endsWith(".schema.json") ? [path] : [];
  }));
  return nested.flat().sort();
}

function exportName(schema, path) {
  if (typeof schema.title === "string" && schema.title.trim()) {
    return schema.title.replace(/[^A-Za-z0-9_$]/g, "");
  }
  return relative(schemaRoot, path)
    .replaceAll(sep, "-")
    .replace(/\.schema\.json$/, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
}

let files;
try {
  files = await findSchemas(schemaRoot);
} catch (error) {
  throw new Error(`Protocol schema directory is unavailable: ${schemaRoot}`, { cause: error });
}
if (files.length === 0) throw new Error(`No *.schema.json files found in ${schemaRoot}`);

const sources = [];
const manifest = [];
for (const path of files) {
  const raw = await readFile(path, "utf8");
  const schema = JSON.parse(raw);
  const name = exportName(schema, path);
  const compiled = await compileFromFile(path, {
    bannerComment: "",
    cwd: schemaRoot,
    declareExternallyReferenced: true,
    style: { singleQuote: false, semi: true },
    unreachableDefinitions: true,
  });
  const schemaPath = relative(repositoryRoot, path).replaceAll(sep, "/");
  manifest.push({ name, path: schemaPath, sha256: createHash("sha256").update(raw).digest("hex") });
  const namespaced = compiled.trim().split("\n").map((line) => `  ${line}`).join("\n");
  sources.push(`// Source: ${schemaPath}\nexport namespace ${name}Schema {\n${namespaced}\n}\nexport type ${name} = ${name}Schema.${name};`);
}

const output = [
  "// GENERATED FILE. DO NOT EDIT.",
  "// Run `npm run generate --workspace @foundry/protocol` after changing schemas.",
  `export const protocolSchemaManifest = ${JSON.stringify(manifest, null, 2)} as const;`,
  ...sources,
  "",
].join("\n\n");

if (check) {
  let current = "";
  try { current = await readFile(outputFile, "utf8"); } catch {}
  if (current !== output) {
    throw new Error("Generated protocol types are stale. Run the protocol generate script and commit src/generated.ts.");
  }
} else {
  await mkdir(dirname(outputFile), { recursive: true });
  await writeFile(outputFile, output, "utf8");
}
