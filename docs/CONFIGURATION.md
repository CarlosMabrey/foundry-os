# Configuration Specification

## 1. Principles

Configuration is typed, versioned, explainable, and layered. It declares intent; it does not become a hidden scripting surface. Security policy may narrow automatically but broadening requires explicit owner elevation.

## 2. Layers and precedence

Lowest to highest:

1. compiled safe defaults;
2. user installation configuration;
3. workspace configuration;
4. project configuration;
5. task/reality override;
6. expiring capability lease.

For every resolved value, `configuration.explain` returns the final value, source layer, source file/record, schema version, and any policy override. Secrets return only reference metadata.

## 3. Locations

Private state:

```text
%LOCALAPPDATA%/Foundry/config.json
{foundryData}/workspaces/{workspaceId}/config.json
{foundryData}/projects/{projectId}/config.json
```

Portable optional project export:

```text
.foundry/project.json
.foundry/runtime.json
.foundry/policies.json
.foundry/context.json
```

Repository configuration is untrusted input until accepted. It cannot name secret values, grant capabilities, enable remote access, or execute arbitrary setup scripts merely by being present.

## 4. Root schema

```json
{
  "schemaVersion": 1,
  "project": {"name": "Atlas"},
  "agents": {"defaultProfile": "codex-default", "maxConcurrentRuns": 4},
  "worktrees": {"branchPrefix": "foundry/", "mergeStrategy": "no-ff"},
  "runtimes": {"targets": []},
  "verification": {"requiredChecks": []},
  "indexing": {"languages": ["typescript"], "exclude": []},
  "context": {"budgets": {}},
  "security": {"networkPolicy": "documentation-only"},
  "retention": {},
  "ui": {"theme": "foundry-dark"}
}
```

Unknown fields produce warnings and are preserved for forward compatibility; unknown security-sensitive fields fail closed.

## 5. Command fields

Executable commands are arrays:

```json
{"executable":"npm","args":["run","dev","--","--port","${FOUNDRY_PORT}"]}
```

Allowed substitutions are a fixed typed set such as `FOUNDRY_PORT`, `REALITY_PATH`, and `PROJECT_PATH`. No shell expressions, command substitution, pipes, or arbitrary environment expansion.

## 6. Profiles

Provider profiles contain adapter kind, executable reference, model alias, supported options allowlist, noninteractive policy, resource limits, and opaque secret references. Runtime profiles contain driver, command, directory, ports, health, and environment references. Verification profiles contain checks, dependencies, timeouts, freshness inputs, and blocking policy.

Profiles are immutable by version once used in evidence. Editing creates a new revision; runs stamp the exact resolved configuration hash.

## 7. Exclusions and paths

Index/context excludes use repository-relative normalized glob syntax with previewable matches. Default excludes cover `.git`, Foundry data, dependencies, build outputs, large binaries, and secret-like files. A project may narrow inclusion; adding sensitive areas requires explicit confirmation.

## 8. Change behavior

Configuration update validates full merged result before commit, calculates affected subsystems, writes revision/event atomically, and triggers only declared invalidations:

- runtime command/health change → future instances stale; active runtime prompts restart;
- verification policy change → previous merge readiness stale;
- index analyzer/exclude change → new graph revision required;
- context budget/rules change → future manifests only;
- provider executable change → capability re-probe;
- security narrowing → immediate lease reevaluation/revocation.

## 9. Commands/events

Commands: `configuration.validate`, `configuration.update`, `configuration.importProject`, `configuration.exportProject`, `configuration.explain`, `profile.createRevision`.

Events: `configuration.updated`, `configuration.import.proposed`, `configuration.import.accepted`, `configuration.invalidated.runtime`, `configuration.invalidated.verification`, `configuration.invalidated.graph`, `provider.profile.reprobe_required`, `security.policy.narrowed`.

## 10. Forbidden shortcuts

- loading arbitrary `.env` values into clients;
- shell strings in configuration;
- configuration that grants its own capabilities;
- mutable provider profiles without revision/hash evidence;
- silent fallback from invalid values;
- provider/model/price constants inside UI components;
- storing user-specific absolute paths in portable project exports unless explicitly requested.

## 11. Acceptance gates

- Layer precedence and explanation are deterministic across Windows path casing.
- Malicious repository config cannot execute or grant authority during import.
- Updating verification configuration immediately invalidates merge readiness.
- Unknown security fields fail closed while benign future fields round-trip.
- Every run/runtime/verification stamps its resolved configuration hash.
- No secret value appears in resolved client configuration.
