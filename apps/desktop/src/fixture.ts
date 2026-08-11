import type { WorkspaceProjection } from "./domain";
export const fixtureProjection: WorkspaceProjection = {
  sequence: 1842, asOf: "2026-08-11T19:20:00Z",
  project: { id: "foundry-os", name: "Foundry OS", path: "C:\\Projects\\foundry-os", branch: "main" },
  realities: [
    { id: "main", name: "MAIN", branch: "main", health: "verified", changes: 0, added: 0, removed: 0, checkpoint: "9f8c2d1" },
    { id: "reality-auth", name: "AUTH FLOW", branch: "feat/auth-flow", provider: "Codex", task: "Secure remote pairing", agent: "Agent 01", health: "verified", selected: true, changes: 12, added: 5, removed: 1, checkpoint: "bd21a87" },
    { id: "reality-graph", name: "GRAPH INDEX", branch: "feat/graph-index", provider: "Claude", task: "Incremental code graph", agent: "Agent 02", health: "waiting", changes: 8, added: 3, removed: 0, checkpoint: "c81e610" },
    { id: "reality-preview", name: "PREVIEW GATE", branch: "feat/preview-gateway", provider: "Gemini", task: "Isolated preview gateway", agent: "Agent 03", health: "failed", changes: 6, added: 2, removed: 2, checkpoint: "5a12f90" }
  ],
  nodes: [
    { id: "control", label: "Control plane", kind: "service", x: 190, y: 230 }, { id: "store", label: "State store", kind: "database", x: 355, y: 310 }, { id: "protocol", label: "Protocol", kind: "package", x: 360, y: 150 },
    { id: "desktop", label: "Desktop shell", kind: "module", x: 540, y: 220 }, { id: "adapters", label: "Agent adapters", kind: "package", x: 195, y: 390 }, { id: "tests", label: "Verification", kind: "test", x: 545, y: 385 },
    { id: "auth", label: "Pairing broker", kind: "service", x: 760, y: 145, realityId: "reality-auth", change: "added", agent: "Agent 01" }, { id: "token", label: "Token vault", kind: "database", x: 890, y: 225, realityId: "reality-auth", change: "modified" },
    { id: "indexer", label: "Graph indexer", kind: "service", x: 755, y: 345, realityId: "reality-graph", change: "added", agent: "Agent 02" }, { id: "symbols", label: "Symbol map", kind: "package", x: 900, y: 405, realityId: "reality-graph", change: "modified" },
    { id: "gateway", label: "Preview gateway", kind: "service", x: 760, y: 545, realityId: "reality-preview", change: "modified", agent: "Agent 03" }, { id: "router", label: "Route broker", kind: "module", x: 915, y: 585, realityId: "reality-preview", change: "removed" }
  ],
  edges: [
    { from: "control", to: "store" }, { from: "control", to: "protocol" }, { from: "protocol", to: "desktop" }, { from: "adapters", to: "control" }, { from: "control", to: "tests" },
    { from: "protocol", to: "auth", kind: "reality" }, { from: "auth", to: "token" }, { from: "store", to: "indexer", kind: "reality" }, { from: "indexer", to: "symbols" }, { from: "tests", to: "gateway", kind: "reality" }, { from: "gateway", to: "router" }
  ],
  repository: [
    { id: "apps", label: "apps", kind: "folder", depth: 0 }, { id: "desktop-dir", label: "desktop", kind: "folder", depth: 1 }, { id: "src", label: "src", kind: "folder", depth: 2 }, { id: "app", label: "App.tsx", kind: "file", depth: 3, status: "modified" },
    { id: "crates", label: "crates", kind: "folder", depth: 0 }, { id: "cp", label: "control-plane", kind: "folder", depth: 1 }, { id: "packages", label: "packages", kind: "folder", depth: 0 }, { id: "protocol-dir", label: "protocol", kind: "folder", depth: 1, status: "added" }, { id: "docs", label: "docs", kind: "folder", depth: 0 }
  ],
  changes: [
    { id: "sc1", title: "Pairing tokens become single-use", detail: "Token redemption now atomically consumes the pending pairing grant.", kind: "modified", evidence: "crates/control-plane/src/pairing.rs" },
    { id: "sc2", title: "Device approval gate added", detail: "Unknown devices wait for local owner approval before receiving a session.", kind: "added", evidence: "crates/control-plane/src/devices.rs" },
    { id: "sc3", title: "Legacy bearer route removed", detail: "Direct bearer authentication no longer reaches preview routes.", kind: "removed", evidence: "crates/gateway/src/auth.rs" }
  ]
};
