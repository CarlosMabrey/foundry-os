import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const forbiddenClientPackages = new Set(["better-sqlite3", "sqlite", "sqlite3", "sql.js", "@libsql/client"]);

for (const area of ["apps", "packages"]) {
  const areaRoot = resolve(root, area);
  for (const entry of await readdir(areaRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifestPath = resolve(areaRoot, entry.name, "package.json");
    let manifest;
    try { manifest = JSON.parse(await readFile(manifestPath, "utf8")); } catch { continue; }
    const dependencies = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies };
    for (const dependency of Object.keys(dependencies)) {
      assert.ok(!forbiddenClientPackages.has(dependency), `${area}/${entry.name} may not depend on ${dependency}; INV-001 reserves durable state writes for the control plane`);
    }
  }
}

const cratesRoot = resolve(root, "crates");
for (const entry of await readdir(cratesRoot, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === "control-plane" || entry.name === "storage") continue;
  const manifestPath = resolve(cratesRoot, entry.name, "Cargo.toml");
  let manifest;
  try { manifest = await readFile(manifestPath, "utf8"); } catch { continue; }
  assert.doesNotMatch(manifest, /foundry-storage|sqlx\s*=/, `crates/${entry.name} may not depend on storage or sqlx directly; route durable writes through the control plane`);
}

console.log("Dependency ownership boundaries OK (INV-001).");
