import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Icon, IconButton, MaterialPanel, type IconName, type StatusTone } from "@foundry/ui";
import { loadWorkspace, LocalProtocolClient } from "./client";
import { fixtureProjection } from "./fixture";
import type { ConnectionState, GraphNode, HealthState, Reality, WorkspaceProjection } from "./domain";

const nav: { id: string; label: string; icon: IconName }[] = [
  { id: "universe", label: "Universe", icon: "universe" }, { id: "build", label: "Build", icon: "build" }, { id: "realities", label: "Realities", icon: "realities" }, { id: "canvas", label: "Canvas", icon: "canvas" }, { id: "memory", label: "Memory", icon: "memory" }
];
const toneForHealth = (health: HealthState): StatusTone => health === "verified" ? "verified" : health === "failed" ? "danger" : health === "waiting" ? "waiting" : "neutral";
const nodeIcon = (kind: GraphNode["kind"]): IconName => kind === "database" ? "database" : kind === "test" ? "test" : kind === "service" ? "globe" : "code";

export function App() {
  const [projection, setProjection] = useState<WorkspaceProjection>(fixtureProjection);
  const [source, setSource] = useState<"loading" | "control-plane" | "fixture">("loading");
  const [connection, setConnection] = useState<ConnectionState>("connecting");
  const [connectionDetail, setConnectionDetail] = useState("Connecting to local control plane…");
  const [selectedRealityId, setSelectedRealityId] = useState("reality-auth");
  const [selectedNodeId, setSelectedNodeId] = useState<string>();
  const [projectionMode, setProjectionMode] = useState<"graph" | "list">("graph");
  const [timeline, setTimeline] = useState(78);
  const [activeMode, setActiveMode] = useState("universe");

  useEffect(() => {
    const abort = new AbortController();
    const client = new LocalProtocolClient();
    let unsubscribe: undefined | (() => void);
    void loadWorkspace(client, abort.signal).then(result => {
      if (abort.signal.aborted) return;
      setProjection(result.projection); setSource(result.source);
      if (result.source === "fixture") {
        setConnection("offline"); setConnectionDetail(`Demo data — ${result.error ?? "local service unavailable"}`);
      } else {
        setConnection("connecting"); setConnectionDetail(`Snapshot received at sequence ${result.projection.sequence}; opening event stream…`);
        unsubscribe = client.subscribe(result.projection.sequence, () => {
          void loadWorkspace(client, abort.signal).then(next => { if (next.source === "control-plane") setProjection(next.projection); });
        }, next => { setConnection(next); setConnectionDetail(next === "live" ? `Live from durable events · sequence ${result.projection.sequence}` : "Event stream interrupted; showing the last confirmed snapshot"); });
      }
    });
    return () => { abort.abort(); unsubscribe?.(); };
  }, []);

  const selectedReality = projection.realities.find(reality => reality.id === selectedRealityId) ?? projection.realities[0];
  const selectedNode = projection.nodes.find(node => node.id === selectedNodeId);
  const isFixture = source === "fixture";
  return <div className="foundry-window">
    <TitleBar project={projection.project.name} connection={connection} />
    <GlobalRail active={activeMode} onActive={setActiveMode} />
    <ProjectPanel projection={projection} active={activeMode} onActive={setActiveMode} />
    <main className="main-surface" aria-label="Universe workspace">
      <ConnectionBanner source={source} connection={connection} detail={connectionDetail} />
      <UniverseHeader projectionMode={projectionMode} setProjectionMode={setProjectionMode} />
      {activeMode === "universe" ? <UniverseSurface projection={projection} selectedRealityId={selectedRealityId} onSelectReality={setSelectedRealityId} selectedNodeId={selectedNodeId} onSelectNode={setSelectedNodeId} mode={projectionMode} /> : <ModePlaceholder mode={activeMode} onUniverse={() => setActiveMode("universe")} />}
    </main>
    <Timeline value={timeline} setValue={setTimeline} projection={projection} />
    <Inspector reality={selectedReality} selectedNode={selectedNode} projection={projection} fixture={isFixture} />
  </div>;
}

function TitleBar({ project, connection }: { project: string; connection: ConnectionState }) {
  return <header className="titlebar" data-tauri-drag-region>
    <div className="titlebar__brand"><Icon name="mark" size={19} /><strong>Foundry</strong><span>/</span><span>{project}</span></div>
    <button className="command-trigger" aria-label="Open command palette"><Icon name="search" size={15} /><span>Search or run a command</span><kbd>Ctrl K</kbd></button>
    <div className="titlebar__actions"><span className={`connection-pip connection-pip--${connection}`} aria-hidden="true"/><span className="titlebar__connection">{connection === "live" ? "Local live" : connection}</span><IconButton icon="bell" label="Notifications"/><div className="window-controls" aria-label="Window controls"><button aria-label="Minimize">―</button><button aria-label="Maximize">□</button><button aria-label="Close">×</button></div></div>
  </header>;
}

function GlobalRail({ active, onActive }: { active: string; onActive: (id: string) => void }) {
  return <nav className="global-rail" aria-label="Primary"><div className="workspace-mark"><Icon name="mark" size={25}/></div><div className="global-rail__items">{nav.map(item => <button key={item.id} className={active === item.id ? "is-active" : ""} onClick={() => onActive(item.id)} aria-label={item.label} aria-current={active === item.id ? "page" : undefined}><Icon name={item.icon}/><span>{item.label}</span></button>)}</div><div className="global-rail__foot"><IconButton label="Settings" icon="settings"/><button className="avatar" aria-label="Profile for Carlo">C</button></div></nav>;
}

function ProjectPanel({ projection, active, onActive }: { projection: WorkspaceProjection; active: string; onActive: (id: string) => void }) {
  return <aside className="project-panel"><button className="project-switcher"><span className="project-monogram">F</span><span><strong>{projection.project.name}</strong><small>{projection.project.branch}</small></span><Icon name="chevron" size={16}/></button>
    <nav className="mode-nav" aria-label="Project modes">{nav.map(item => <button key={item.id} className={active === item.id ? "is-active" : ""} onClick={() => onActive(item.id)}><Icon name={item.icon} size={17}/><span>{item.label}</span>{item.id === "build" && <span className="count">3</span>}</button>)}</nav>
    <div className="panel-section-heading"><span>Repository</span><IconButton label="Search repository" icon="search"/></div>
    <div className="repo-tree" role="tree" aria-label="Repository files">{projection.repository.map(item => <button role="treeitem" aria-level={item.depth + 1} key={item.id} style={{ paddingLeft: 12 + item.depth * 14 }}><Icon name={item.kind === "folder" ? "chevron" : "code"} size={14}/><span>{item.label}</span>{item.status && <span className={`file-status file-status--${item.status}`}>{item.status === "modified" ? "M" : "A"}</span>}</button>)}</div>
    <div className="project-panel__footer"><Icon name="branch" size={15}/><span>{projection.project.branch}</span><span className="spacer"/><span>{projection.repository.filter(x => x.status).length} changes</span></div>
  </aside>;
}

function ConnectionBanner({ source, connection, detail }: { source: string; connection: ConnectionState; detail: string }) {
  if (source === "control-plane" && connection === "live") return null;
  const tone = source === "fixture" ? "waiting" : connection === "degraded" ? "danger" : "neutral";
  return <div className={`connection-banner connection-banner--${tone}`} role="status"><Icon name={tone === "danger" ? "warning" : "database"} size={16}/><strong>{source === "fixture" ? "DEMO PROJECTION" : source === "loading" ? "CONNECTING" : "CACHED SNAPSHOT"}</strong><span>{detail}</span></div>;
}

function UniverseHeader({ projectionMode, setProjectionMode }: { projectionMode: "graph" | "list"; setProjectionMode: (mode: "graph" | "list") => void }) {
  return <div className="surface-header"><div><p className="eyebrow">Project topology</p><h1>Universe</h1></div><div className="surface-tools"><div className="segmented" aria-label="Projection type"><button className={projectionMode === "graph" ? "is-active" : ""} onClick={() => setProjectionMode("graph")}><Icon name="graph" size={15}/>Graph</button><button className={projectionMode === "list" ? "is-active" : ""} onClick={() => setProjectionMode("list")}><Icon name="list" size={15}/>Accessible list</button></div><IconButton icon="search" label="Search graph"/><IconButton icon="fit" label="Fit graph to view"/></div></div>;
}

function UniverseSurface(props: { projection: WorkspaceProjection; selectedRealityId: string; onSelectReality: (id: string) => void; selectedNodeId?: string; onSelectNode: (id: string) => void; mode: "graph" | "list" }) {
  if (props.mode === "list") return <GraphList {...props}/>;
  const { projection, selectedRealityId, onSelectReality, selectedNodeId, onSelectNode } = props;
  const positions = new Map(projection.nodes.map(node => [node.id, node]));
  return <section className="universe" aria-label="Architecture graph visual projection">
    <div className="graph-legend"><span><i className="legend-main"/>MAIN</span><span><i className="legend-added"/>Added</span><span><i className="legend-modified"/>Modified</span><span><i className="legend-removed"/>Removed</span></div>
    <svg className="universe__svg" viewBox="0 0 1080 700" role="img" aria-labelledby="graph-title graph-desc"><title id="graph-title">Foundry OS architecture and worktree realities</title><desc id="graph-desc">Main architecture on the left branches into three bounded worktree realities on the right. Use Accessible list for full keyboard navigation.</desc>
      <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="rgba(220,235,245,.035)" strokeWidth="1"/></pattern><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="rgba(54,200,244,.22)" strokeWidth="2"/></pattern><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="rgba(183,193,200,.38)"/></marker></defs>
      <rect width="1080" height="700" fill="url(#grid)"/>
      <RealityRegion id="main" x={70} y={78} w={545} h={520} name="MAIN" sub="9f8c2d1 · base reality" selected={selectedRealityId === "main"} onSelect={onSelectReality}/>
      <RealityRegion id="reality-auth" x={650} y={55} w={380} h={175} name="AUTH FLOW" sub="feat/auth-flow · verified" selected={selectedRealityId === "reality-auth"} onSelect={onSelectReality}/>
      <RealityRegion id="reality-graph" x={650} y={263} w={380} h={175} name="GRAPH INDEX" sub="feat/graph-index · waiting" selected={selectedRealityId === "reality-graph"} onSelect={onSelectReality}/>
      <RealityRegion id="reality-preview" x={650} y={471} w={380} h={175} name="PREVIEW GATE" sub="feat/preview-gateway · failed" selected={selectedRealityId === "reality-preview"} onSelect={onSelectReality}/>
      <g className="graph-edges">{projection.edges.map((edge, index) => { const from = positions.get(edge.from); const to = positions.get(edge.to); if (!from || !to) return null; const mx = from.x + (to.x - from.x) * .55; return <path key={`${edge.from}-${edge.to}`} className={edge.kind === "reality" ? "edge-reality" : ""} d={`M${from.x} ${from.y} C${mx} ${from.y},${mx} ${to.y},${to.x} ${to.y}`} markerEnd="url(#arrow)"/>; })}</g>
      {projection.nodes.map(node => <GraphNodeView key={node.id} node={node} selected={node.id === selectedNodeId} onSelect={onSelectNode}/>)}
    </svg>
    <div className="zoom-control"><IconButton icon="plus" label="Zoom in"/><span>86%</span><IconButton icon="minus" label="Zoom out"/></div>
    <div className="minimap" aria-hidden="true"><span className="minimap__base"/><span className="minimap__r1"/><span className="minimap__r2"/><span className="minimap__r3"/><i/></div>
  </section>;
}

function RealityRegion({ id, x, y, w, h, name, sub, selected, onSelect }: { id: string; x: number; y: number; w: number; h: number; name: string; sub: string; selected: boolean; onSelect: (id: string) => void }) {
  return <g className={`reality-region ${selected ? "is-selected" : ""}`} onClick={() => onSelect(id)} role="button" tabIndex={0} aria-label={`Select ${name} reality`} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") onSelect(id); }}><rect x={x} y={y} width={w} height={h} rx="15"/><text x={x + 18} y={y + 27} className="reality-region__name">{name}</text><text x={x + 18} y={y + 47} className="reality-region__sub">{sub}</text></g>;
}

function GraphNodeView({ node, selected, onSelect }: { node: GraphNode; selected: boolean; onSelect: (id: string) => void }) {
  const labelW = Math.max(112, node.label.length * 7.5 + 43); const x = node.x - labelW / 2; const y = node.y - 21;
  return <g className={`graph-node graph-node--${node.change ?? "base"} ${selected ? "is-selected" : ""}`} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={`${node.label}, ${node.kind}${node.change ? `, ${node.change}` : ""}${node.agent ? `, modified by ${node.agent}` : ""}`} onClick={() => onSelect(node.id)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") onSelect(node.id); }}><rect width={labelW} height="42" rx="8"/><foreignObject x="10" y="10" width="22" height="22"><span className="graph-node__icon"><Icon name={nodeIcon(node.kind)} size={17}/></span></foreignObject><text x="39" y="26">{node.label}</text>{node.change && <path className="change-notch" d={`M${labelW - 22} 0h14a8 8 0 0 1 8 8v14Z`}/>} {node.agent && <g className="agent-anchor" transform={`translate(${labelW - 8} -9)`}><circle r="10"/><text y="3">A</text></g>}</g>;
}

function GraphList({ projection, selectedRealityId, onSelectReality, selectedNodeId, onSelectNode }: Parameters<typeof UniverseSurface>[0]) {
  return <section className="graph-list" aria-label="Architecture graph accessible list"><p>This list is an equivalent projection of the graph. Choose a reality, then inspect any architecture entity.</p>{projection.realities.map(reality => { const nodes = projection.nodes.filter(node => (reality.id === "main" ? !node.realityId : node.realityId === reality.id)); return <div className={`graph-list__group ${selectedRealityId === reality.id ? "is-selected" : ""}`} key={reality.id}><button className="graph-list__reality" onClick={() => onSelectReality(reality.id)}><span><strong>{reality.name}</strong><small>{reality.branch} · {reality.checkpoint}</small></span><Badge tone={toneForHealth(reality.health)}>{reality.health}</Badge></button><ul>{nodes.map(node => <li key={node.id}><button className={selectedNodeId === node.id ? "is-selected" : ""} onClick={() => onSelectNode(node.id)}><Icon name={nodeIcon(node.kind)} size={17}/><span><strong>{node.label}</strong><small>{node.kind}{node.change ? ` · ${node.change}` : ""}</small></span>{node.agent && <Badge tone="active">{node.agent}</Badge>}</button></li>)}</ul></div>; })}</section>;
}

function Timeline({ value, setValue, projection }: { value: number; setValue: (value: number) => void; projection: WorkspaceProjection }) {
  return <footer className="timeline"><div className="transport"><IconButton icon="play" label="Play project history"/><span className="timeline__label"><strong>Project history</strong><small>Checkpoint {projection.realities[1]?.checkpoint ?? projection.project.branch}</small></span></div><div className="timeline__track"><input type="range" aria-label="Project history checkpoint" min="0" max="100" value={value} onChange={event => setValue(Number(event.target.value))}/><div className="timeline__ticks"><span>Base</span><i/><i/><i/><span>Now</span></div></div><Badge tone="active">{value === 100 ? "LIVE" : `${Math.round((100 - value) * .6)}m ago`}</Badge></footer>;
}

function Inspector({ reality, selectedNode, projection, fixture }: { reality: Reality; selectedNode?: GraphNode; projection: WorkspaceProjection; fixture: boolean }) {
  const canMerge = !fixture && reality.id !== "main" && reality.health === "verified";
  return <aside className="inspector" aria-label="Selection inspector"><div className="inspector__top"><p className="eyebrow">{selectedNode ? selectedNode.kind : "Selected reality"}</p><div className="inspector__title"><h2>{selectedNode?.label ?? reality.name}</h2><IconButton icon="chevron" label="Collapse inspector"/></div>{selectedNode ? <p className="inspector__summary">{selectedNode.change ? `${selectedNode.change} in ${reality.name}` : "Base architecture entity"}</p> : <><code>{reality.branch}</code><div className="inspector__badges"><Badge tone={toneForHealth(reality.health)}>{reality.health === "verified" ? "Runtime verified" : reality.health}</Badge>{reality.agent && <Badge tone="active">{reality.agent}</Badge>}</div></>}</div>
    <section className="health-section"><h3>Independent status</h3><HealthRow label="Agent run" value={reality.agent ? "Completed" : "No active run"} tone={reality.agent ? "verified" : "neutral"}/><HealthRow label="Runtime" value={reality.health === "verified" ? "Healthy" : reality.health === "failed" ? "Unreachable" : "Awaiting probe"} tone={toneForHealth(reality.health)}/><HealthRow label="Verification" value={reality.health === "verified" ? "18 checks passed" : reality.health === "failed" ? "2 checks failed" : "Not complete"} tone={toneForHealth(reality.health)}/><HealthRow label="Review" value="Not approved" tone="neutral"/></section>
    <section className="change-section"><div className="inspector-section-title"><h3>Semantic change</h3><span>{reality.changes}</span></div>{projection.changes.slice(0, selectedNode ? 1 : 3).map(change => <button className="change-item" key={change.id}><span className={`change-glyph change-glyph--${change.kind}`}>{change.kind === "added" ? "+" : change.kind === "removed" ? "−" : "~"}</span><span><strong>{change.title}</strong><small>{change.detail}</small><code>{change.evidence}</code></span></button>)}</section>
    <section className="preview-card"><div className="preview-card__chrome"><i/><i/><i/><span>Authenticated preview</span></div><div className="preview-card__body"><Icon name="canvas" size={28}/><strong>Preview not started</strong><small>Start a runtime to capture this reality.</small></div></section>
    <section className="decision-section"><Button className="fork-action"><Icon name="fork" size={17}/>Fork</Button><Button className="reject-action" disabled={fixture || reality.id === "main"}><Icon name="reject" size={17}/>Reject</Button><Button className="merge-action" disabled={!canMerge} title={fixture ? "Commands are disabled while demo data is shown" : undefined}><Icon name="merge" size={17}/>Merge</Button>{fixture && <p><Icon name="warning" size={14}/>Actions disabled: this is a clearly labeled demo projection.</p>}</section>
  </aside>;
}

function HealthRow({ label, value, tone }: { label: string; value: string; tone: StatusTone }) { return <div className="health-row"><span>{label}</span><Badge tone={tone}>{value}</Badge></div>; }
function ModePlaceholder({ mode, onUniverse }: { mode: string; onUniverse: () => void }) { return <section className="mode-placeholder"><Icon name={(nav.find(n => n.id === mode)?.icon ?? "universe") as IconName} size={34}/><p className="eyebrow">M0 shell</p><h2>{mode[0].toUpperCase() + mode.slice(1)}</h2><p>This route is reserved by the product architecture. The M0 vertical slice implements the Universe control surface first.</p><Button onClick={onUniverse}>Return to Universe</Button></section>; }
