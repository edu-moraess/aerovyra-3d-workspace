import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Activity,
  Box,
  Eye,
  EyeOff,
  Focus,
  Layers3,
  Maximize2,
  Moon,
  Plane,
  RotateCcw,
  ScanEye,
  Ship,
  Sun,
  Waves,
} from "lucide-react";
import EngineeringWorkbench from "./EngineeringWorkbench";
import AssemblyTree from "./AssemblyTree";
import LayerManager from "./panels/LayerManager";
import ProvenanceDisclosure from "./panels/ProvenanceDisclosure";
import RadarScope from "./panels/RadarScope";
import ScientificFieldPanel from "./panels/ScientificFieldPanel";
import { getWorkspacePlatformDefinition } from "../domain/platforms/workspaceAdapter";
import { useWorkspaceStore, type Platform, type Domain } from "../store/workspaceStore";

const Scene = lazy(() => import("../core/Scene"));

const platforms: {
  id: Platform;
  code: string;
  name: string;
  desc: string;
  icon: typeof Plane;
  domainLabel: string;
  domain: Exclude<Domain, "model">;
}[] = [
  {
    id: "aircraft",
    code: "FX-01",
    name: "Multirole Aircraft",
    desc: "Manned aerial platform",
    icon: Plane,
    domainLabel: "AIR",
    domain: "aerial",
  },
  {
    id: "uav",
    code: "UAV-02",
    name: "Aerial Drone",
    desc: "Unmanned aerial system",
    icon: ScanEye,
    domainLabel: "UAS",
    domain: "aerial",
  },
  {
    id: "vessel",
    code: "NV-01",
    name: "Surface Vessel",
    desc: "Multi-purpose maritime platform",
    icon: Ship,
    domainLabel: "MARITIME",
    domain: "maritime",
  },
  {
    id: "usv",
    code: "USV-03",
    name: "Uncrewed Surface Vessel",
    desc: "Autonomous surface craft",
    icon: Waves,
    domainLabel: "USV",
    domain: "maritime",
  },
  { id: "gripen-e", code: "GRIPEN-E", name: "Delta-wing multirole fighter", desc: "Reference-inspired concept configuration", icon: Plane, domainLabel: "AIR", domain: "aerial" },
  { id: "f35a", code: "F-35A", name: "Low-observable multirole fighter", desc: "Reference-inspired concept configuration", icon: Plane, domainLabel: "AIR", domain: "aerial" },
  { id: "mq9b", code: "MQ-9B", name: "General Atomics MQ-9B", desc: "Reference-inspired MALE UAV", icon: ScanEye, domainLabel: "UAS", domain: "aerial" },
  { id: "quad-uav", code: "QUAD-UAV", name: "Reconnaissance Quadrotor", desc: "Reference-inspired multirotor UAV", icon: ScanEye, domainLabel: "UAS", domain: "aerial" },
  { id: "frigate", code: "FRIGATE-01", name: "Multi-role Frigate", desc: "Reference-inspired naval combatant", icon: Ship, domainLabel: "MARITIME", domain: "maritime" },
  { id: "patrol-vessel", code: "OPV-01", name: "Offshore Patrol Vessel", desc: "Reference-inspired patrol vessel", icon: Ship, domainLabel: "MARITIME", domain: "maritime" },
];

const domainOptions: { id: Domain; label: string }[] = [
  { id: "aerial", label: "AERIAL" },
  { id: "maritime", label: "MARITIME" },
  { id: "model", label: "MODEL SPACE" },
];

export default function App() {
  const [fps, setFps] = useState<number | null>(null);
  const [dockTab, setDockTab] = useState<"telemetry" | "timeline" | "radar" | "fields" | "diagnostics">("telemetry");
  const [mobilePanel, setMobilePanel] = useState<"registry" | "inspector" | null>(null);
  const [registryFilter, setRegistryFilter] = useState<"all" | "aerial" | "maritime">("all");

  const platform = useWorkspaceStore((s) => s.platform);
  const domain = useWorkspaceStore((s) => s.domain);
  const setDomain = useWorkspaceStore((s) => s.setDomain);
  const setPlatform = useWorkspaceStore((s) => s.setPlatform);
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const setSelectedPart = useWorkspaceStore((s) => s.setSelectedPart);
  const setSoloPart = useWorkspaceStore((s) => s.setSoloPart);
  const togglePartVisibility = useWorkspaceStore((s) => s.togglePartVisibility);
  const view = useWorkspaceStore((s) => s.view);
  const setView = useWorkspaceStore((s) => s.setView);
  const camera = useWorkspaceStore((s) => s.camera);
  const setCamera = useWorkspaceStore((s) => s.setCamera);
  const viewMode = useWorkspaceStore((s) => s.viewMode);
  const setViewMode = useWorkspaceStore((s) => s.setViewMode);
  const night = useWorkspaceStore((s) => s.night);
  const setNight = useWorkspaceStore((s) => s.setNight);
  const simulation = useWorkspaceStore((s) => s.simulation);
  const simulationState = useWorkspaceStore((s) => s.simulationState);
  const setSimulationPaused = useWorkspaceStore((s) => s.setSimulationPaused);
  const setTimeScale = useWorkspaceStore((s) => s.setTimeScale);
  const [timelineIndex, setTimelineIndex] = useState(-1);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const timelineCursorSequence = useWorkspaceStore((s) => s.timelineCursorSequence);
  const setTimelineCursorSequence = useWorkspaceStore((s) => s.setTimelineCursorSequence);
  const timelineSamples = simulationState.telemetryHistory;
  const timelineSamplesRef = useRef(timelineSamples);
  const timelineIndexRef = useRef(timelineIndex);
  timelineSamplesRef.current = timelineSamples;
  timelineIndexRef.current = timelineIndex;
  const displayedTimelineIndex = timelineSamples.length === 0
    ? -1
    : timelineCursorSequence === null
      ? timelineSamples.length - 1
      : Math.max(0, timelineSamples.findIndex((sample) => sample.sequence === timelineCursorSequence));
  const timelineSample = displayedTimelineIndex >= 0
    ? timelineSamples[displayedTimelineIndex]
    : undefined;
  const telemetryDisplaySample = timelineSample ?? simulationState;

  const asset = platforms.find((p) => p.id === platform)!;
  const platformDefinition = getWorkspacePlatformDefinition(platform);
  const selectedSensor = platformDefinition?.sensors.find((sensor) => sensor.id === selectedPart);
  const selectedComponent = platformDefinition?.components.find(
    (component) =>
      component.meshNode === selectedPart ||
      (selectedSensor !== undefined && component.id === selectedSensor.componentId),
  );
  const parentComponent = selectedComponent?.parentId
    ? platformDefinition?.components.find((component) => component.id === selectedComponent.parentId)
    : undefined;
  const visiblePlatforms = registryFilter === "all"
    ? platforms
    : platforms.filter((item) => item.domain === registryFilter);
  const handleDomainChange = (nextDomain: Domain) => {
    setDomain(nextDomain);
    if (nextDomain === "model") return;
    const currentBelongsToDomain = platforms.some(
      (item) => item.id === platform && item.domain === nextDomain,
    );
    if (!currentBelongsToDomain) {
      const firstAvailable = platforms.find((item) => item.domain === nextDomain);
      if (firstAvailable) setPlatform(firstAvailable.id);
    }
  };
  const isMaritime = ["vessel", "usv", "frigate", "patrol-vessel"].includes(platform);

  useEffect(() => {
    setTimelinePlaying(false);
    setTimelineCursorSequence(null);
    setTimelineIndex(-1);
  }, [platform, setTimelineCursorSequence]);

  useEffect(() => {
    if (!timelinePlaying) return;
    const interval = window.setInterval(() => {
      const samples = timelineSamplesRef.current;
      const lastIndex = samples.length - 1;
      if (lastIndex < 0) return;
      const nextIndex = Math.min(timelineIndexRef.current < 0 ? 0 : timelineIndexRef.current + 1, lastIndex);
      setTimelineIndex(nextIndex);
      setTimelineCursorSequence(samples[nextIndex].sequence);
    }, 500);
    return () => window.clearInterval(interval);
  }, [timelinePlaying, setTimelineCursorSequence]);

  useEffect(() => {
    if (timelineCursorSequence !== null && timelineSamples.length > 0 &&
      !timelineSamples.some((sample) => sample.sequence === timelineCursorSequence)) {
      setTimelineIndex(0);
      setTimelineCursorSequence(timelineSamples[0].sequence);
    }
    if (timelinePlaying && timelineSamples.length > 0 && displayedTimelineIndex >= timelineSamples.length - 1) {
      setTimelinePlaying(false);
    }
  }, [timelinePlaying, timelineSamples.length, timelineSamples[0]?.sequence, displayedTimelineIndex, timelineCursorSequence, setTimelineCursorSequence]);

  useEffect(() => {
    const handleRenderFps = (event: Event) => {
      const value = (event as CustomEvent<number>).detail;
      setFps(Number.isFinite(value) && value > 0 ? value : null);
    };
    window.addEventListener("aerovyra:render-fps", handleRenderFps);
    return () => window.removeEventListener("aerovyra:render-fps", handleRenderFps);
  }, []);

  const cameraPresets = [
    { id: "iso" as const, label: "ISO" },
    { id: "top" as const, label: "TOP" },
    { id: "front" as const, label: "FRONT" },
    { id: "back" as const, label: "REAR" },
    { id: "left" as const, label: "LEFT" },
    { id: "right" as const, label: "RIGHT" },
  ];

  return (
    <div className="app-shell">
      {/* ========== TOP APPLICATION BAR ========== */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="brand-mark">
            <Box size={14} strokeWidth={1.75} />
          </div>
          <div className="brand-text">
            <strong>AEROVYRA</strong>
            <span>Defense & Maritime Simulation Lab</span>
          </div>
        </div>

        <div className="topbar-context">
              <div className="context-chip">
                <span className="dot" />
                <span>{asset.code}</span>
                <span aria-hidden="true" style={{ color: "var(--text-muted)" }}>·</span>
                <span className="context-name">{asset.name}</span>
              </div>

          <div className="domain-tabs" role="tablist" aria-label="Workspace domain">
            {domainOptions.map((opt) => (
              <button
                key={opt.id}
                role="tab"
                className={`domain-tab ${domain === opt.id ? "active" : ""}`}
                aria-selected={domain === opt.id}
                onClick={() => handleDomainChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="topbar-actions">
          <button
            className={`icon-btn ${camera === "orthographic" ? "active" : ""}`}
            title="Toggle orthographic"
            onClick={() => setCamera(camera === "perspective" ? "orthographic" : "perspective")}
          >
            <Maximize2 size={14} />
          </button>
          <button
            className={`icon-btn ${night ? "active" : ""}`}
            title="Toggle lighting"
            onClick={() => setNight(!night)}
          >
            {night ? <Moon size={14} /> : <Sun size={14} />}
          </button>
          <button className="icon-btn" title="Reset view" onClick={() => setView("iso")}>
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {/* ========== WORKSPACE ========== */}
      <div className="workspace">
        {/* LEFT NAVIGATION */}
        <aside className={`left-nav ${mobilePanel === "registry" ? "drawer-open" : ""}`} aria-label="Platform registry and assembly hierarchy">
          <div className="nav-section" style={{ flex: "0 0 auto" }}>
            <div className="nav-section-header">
              <span>
                <Layers3 size={12} /> Platform Registry
              </span>
            </div>
            <div className="registry-domain-filter" aria-label="Filter platforms by domain">
              {(["all", "aerial", "maritime"] as const).map((filter) => (
                <button
                  key={filter}
                  className={registryFilter === filter ? "active" : ""}
                  aria-pressed={registryFilter === filter}
                  onClick={() => setRegistryFilter(filter)}
                >
                  {filter === "all" ? "ALL" : filter.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="platform-list">
              {visiblePlatforms.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    className={`platform-item ${platform === p.id ? "active" : ""}`}
                    onClick={() => { setPlatform(p.id); setMobilePanel(null); }}
                  >
                    <div className="platform-icon">
                      <Icon size={15} strokeWidth={1.6} />
                    </div>
                    <div className="platform-meta">
                      <strong>{p.code}</strong>
                      <span>{p.name}</span>
                      <em>{p.domainLabel}</em>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="nav-section" style={{ flex: 1, minHeight: 0, borderTop: "1px solid var(--border-subtle)" }}>
            <div className="nav-section-header">
              <span>
                <Box size={12} /> Assembly Hierarchy
              </span>
            </div>
            <div className="hierarchy-tree">
              <AssemblyTree />
            </div>
          </div>
        </aside>

        {/* CENTRAL 3D VIEWPORT */}
        <main className="viewport-area">
          <div className="viewport-canvas">
            <Suspense fallback={<div className="viewport-loading" role="status" aria-live="polite"><span className="viewport-loading-mark" /><strong>INITIALIZING 3D WORKSPACE</strong><small>Preparing geometry, materials and scene graph</small></div>}><Scene onSelect={setSelectedPart} /></Suspense>
          </div>

          <div className="viewport-overlay">
            {/* Viewport toolbar */}
            <div className="viewport-toolbar">
              <div className="tool-group">
                <button
                  className={`tool-btn ${viewMode === "shaded" ? "active" : ""}`}
                  onClick={() => setViewMode("shaded")}
                >
                  SHADED
                </button>
                <button
                  className={`tool-btn ${viewMode === "wireframe" ? "active" : ""}`}
                  onClick={() => setViewMode("wireframe")}
                >
                  WIRE
                </button>
                <button
                  className={`tool-btn ${viewMode === "xray" ? "active" : ""}`}
                  onClick={() => setViewMode("xray")}
                >
                  X-RAY
                </button>
                <button
                  className={`tool-btn ${viewMode === "blueprint" ? "active" : ""}`}
                  onClick={() => setViewMode("blueprint")}
                >
                  TECH
                </button>
              </div>
            </div>

            <LayerManager />

            {/* Status strip */}
            <div className="viewport-status">
              <span>
                <strong>{!simulation ? "IDLE" : simulationState.paused ? "PAUSED" : fps === null ? "—" : fps}</strong>{simulation && !simulationState.paused && fps !== null ? " FPS" : ""}
              </span>
              <span className="sep" />
              <span>
                VIEW <strong>{view.toUpperCase()}</strong>
              </span>
              <span className="sep" />
              <span>
                {camera === "perspective" ? "PERSPECTIVE" : "ORTHOGRAPHIC"}
              </span>
              <span className="sep" />
              <span>
                {domain === "model" ? "MODEL SPACE" : domain.toUpperCase()}
              </span>
            </div>

            {/* Camera presets */}
            <div className="camera-presets">
              {cameraPresets.map((c) => (
                <button
                  key={c.id}
                  className={view === c.id ? "active" : ""}
                  onClick={() => setView(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </main>

        {/* RIGHT INSPECTOR */}
        <aside className={`right-inspector ${mobilePanel === "inspector" ? "drawer-open" : ""}`} aria-label="Component inspector">
          <div className="inspector-header">
            <span>Inspector</span>
            {selectedPart && (
              <button
                className="icon-btn"
                style={{ width: 24, height: 24 }}
                title="Clear selection"
                onClick={() => setSelectedPart(null)}
              >
                <EyeOff size={12} />
              </button>
            )}
          </div>

          <div className="inspector-body">
            {selectedPart ? (
              <>
                <div className="inspector-section">
                  <div className="inspector-section-title">Selected Component</div>
                  <div className="prop-row">
                    <span className="prop-label">Name</span>
                    <span className="prop-value mono">{selectedSensor ? `${selectedSensor.type} sensor` : selectedComponent?.name ?? selectedPart}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Platform</span>
                    <span className="prop-value mono">{asset.code}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Domain</span>
                    <span className="prop-value">{asset.domainLabel}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Category</span>
                    <span className="prop-value">{selectedComponent?.category.replace(/_/g, " ").toUpperCase() ?? (selectedSensor ? "SENSOR" : "UNMAPPED SCENE NODE")}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Mesh node</span>
                    <span className="prop-value mono">{selectedSensor?.id ?? selectedComponent?.meshNode ?? selectedPart}</span>
                  </div>
                  {selectedComponent && (
                    <div className="prop-row">
                      <span className="prop-label">Parent</span>
                      <span className="prop-value">{parentComponent?.name ?? "Platform root"}</span>
                    </div>
                  )}
                </div>

                {selectedSensor && (
                  <div className="inspector-section">
                    <div className="inspector-section-title">Sensor Definition</div>
                    <div className="prop-row">
                      <span className="prop-label">Type</span>
                      <span className="prop-value">{selectedSensor.type.toUpperCase()}</span>
                    </div>
                    <div className="prop-row">
                      <span className="prop-label">Status</span>
                      <span className="prop-value">{selectedSensor.status.toUpperCase()}</span>
                    </div>
                    <div className="prop-row">
                      <span className="prop-label">Position</span>
                      <span className="prop-value mono">{selectedSensor.position.map((value) => value.toFixed(2)).join(", ")} m</span>
                    </div>
                    <details className="metric-provenance">
                      <summary>
                        <span className={`origin-badge ${selectedSensor.provenance.origin}`}>{selectedSensor.provenance.origin}</span>
                        <span>SENSOR PROVENANCE</span>
                        <span className="provenance-validation">{selectedSensor.provenance.validationStatus}</span>
                      </summary>
                      <div className="metric-provenance-grid">
                        <span>Source ID</span><strong>{selectedSensor.provenance.sourceId}</strong>
                        <span>Source type</span><strong>{selectedSensor.provenance.sourceType}</strong>
                        <span>Schema</span><strong>{selectedSensor.provenance.schemaVersion}</strong>
                        <span>Description</span><strong>{selectedSensor.provenance.description ?? "Not supplied"}</strong>
                      </div>
                    </details>
                  </div>
                )}

                <div className="inspector-section">
                  <div className="inspector-section-title">Model & Provenance</div>
                  <div className="prop-row">
                    <span className="prop-label">Fidelity</span>
                    <span className="prop-value">{String(platformDefinition?.metadata.fidelity ?? "unavailable").replace(/-/g, " ").toUpperCase()}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Format</span>
                    <span className="prop-value mono">{platformDefinition?.model.format.toUpperCase() ?? "—"}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Frame / unit</span>
                    <span className="prop-value mono">{platformDefinition?.model.coordinateSystem ?? "—"} / {platformDefinition?.model.unit ?? "—"}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Origin</span>
                    <span className="origin-badge illustrative">{selectedSensor?.provenance.origin ?? platformDefinition?.provenance.origin ?? "unavailable"}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Schema</span>
                    <span className="prop-value mono">{platformDefinition?.provenance.schemaVersion ?? "—"}</span>
                  </div>
                  <p style={{ color: "var(--text-tertiary)", fontSize: 9, lineHeight: 1.45, marginTop: 7 }}>
                    {selectedComponent
                      ? "Component metadata is sourced from the platform registry. Component-specific measured provenance is not yet attached."
                      : platformDefinition?.provenance.description ?? "No provenance description is available."}
                  </p>
                </div>

                {selectedComponent && !selectedSensor && (
                  <div className="inspector-section">
                    <div className="inspector-section-title">Actions</div>
                    <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                      <button
                        className="sim-btn"
                        onClick={() => setSoloPart(selectedPart)}
                      >
                        <Focus size={12} /> Isolate
                      </button>
                      <button className="sim-btn" onClick={() => togglePartVisibility(selectedPart)}>
                        <Eye size={12} /> Hide
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="inspector-section">
                  <div className="inspector-section-title">Active Platform</div>
                  <div className="prop-row">
                    <span className="prop-label">Registry ID</span>
                    <span className="prop-value mono">{platformDefinition?.id ?? asset.code}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Platform</span>
                    <span className="prop-value">{platformDefinition?.name ?? asset.name}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Domain</span>
                    <span className="prop-value">{platformDefinition?.domain.toUpperCase() ?? asset.domainLabel}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Components</span>
                    <span className="prop-value mono">{platformDefinition?.components.length ?? 0}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Sensors</span>
                    <span className="prop-value mono">{platformDefinition?.sensors.length ?? 0}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Fidelity</span>
                    <span className="prop-value">{String(platformDefinition?.metadata.fidelity ?? "unavailable").replace(/-/g, " ").toUpperCase()}</span>
                  </div>
                </div>
                <div className="inspector-section">
                  <div className="inspector-section-title">Model Definition</div>
                  <div className="prop-row">
                    <span className="prop-label">Format</span>
                    <span className="prop-value mono">{platformDefinition?.model.format.toUpperCase() ?? "—"}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Coordinate frame</span>
                    <span className="prop-value mono">{platformDefinition?.model.coordinateSystem ?? "—"}</span>
                  </div>
                  <div className="prop-row">
                    <span className="prop-label">Unit</span>
                    <span className="prop-value mono">{platformDefinition?.model.unit ?? "—"}</span>
                  </div>
                  <p style={{ color: "var(--text-tertiary)", fontSize: 9, lineHeight: 1.45, marginTop: 7 }}>
                    {typeof platformDefinition?.metadata.description === "string" ? platformDefinition.metadata.description : "No platform description is available."}
                  </p>
                </div>
                <div className="inspector-section">
                  <div className="inspector-section-title">Mass Properties</div>
                  {platformDefinition?.massProperties ? (
                    <>
                      <div className="prop-row">
                        <span className="prop-label">Mass</span>
                        <span className="prop-value mono">{platformDefinition.massProperties.massKg.toLocaleString()} kg</span>
                      </div>
                      <div className="prop-row">
                        <span className="prop-label">Center of gravity</span>
                        <span className="prop-value mono">{platformDefinition.massProperties.centerOfGravityM.map((value) => value.toFixed(3)).join(", ")} m</span>
                      </div>
                      <div className="prop-row">
                        <span className="prop-label">Reference frame</span>
                        <span className="prop-value mono">{platformDefinition.massProperties.referenceFrame}</span>
                      </div>
                      {platformDefinition.massProperties.inertiaKgM2 && (
                        <div className="prop-row">
                          <span className="prop-label">Inertia tensor</span>
                          <span className="prop-value mono">{platformDefinition.massProperties.inertiaKgM2.map((value) => value.toFixed(2)).join(", ")} kg·m²</span>
                        </div>
                      )}
                      <details className="metric-provenance">
                        <summary>
                          <span className={`origin-badge ${platformDefinition.massProperties.provenance.origin}`}>{platformDefinition.massProperties.provenance.origin}</span>
                          <span>MASS DATA PROVENANCE</span>
                          <span className="provenance-validation">{platformDefinition.massProperties.provenance.validationStatus}</span>
                        </summary>
                        <div className="metric-provenance-grid">
                          <span>Source ID</span><strong>{platformDefinition.massProperties.provenance.sourceId}</strong>
                          <span>Source type</span><strong>{platformDefinition.massProperties.provenance.sourceType}</strong>
                          <span>Schema</span><strong>{platformDefinition.massProperties.provenance.schemaVersion}</strong>
                          <span>Reference frame</span><strong>{platformDefinition.massProperties.referenceFrame}</strong>
                          <span>Description</span><strong>{platformDefinition.massProperties.provenance.description ?? "Not supplied"}</strong>
                        </div>
                      </details>
                    </>
                  ) : (
                    <>
                      <div className="prop-row">
                        <span className="prop-label">Availability</span>
                        <span className="origin-badge illustrative">UNAVAILABLE</span>
                      </div>
                      <div className="prop-row">
                        <span className="prop-label">Reference frame</span>
                        <span className="prop-value mono">NOT SUPPLIED</span>
                      </div>
                      <p style={{ color: "var(--text-tertiary)", fontSize: 9, lineHeight: 1.45, marginTop: 7 }}>
                        No sourced mass, center-of-gravity or inertia dataset is registered for this conceptual model. No values are inferred from procedural geometry.
                      </p>
                    </>
                  )}
                </div>
                <div className="empty-inspector">
                  <p>Select a component in the viewport or assembly hierarchy to inspect its registry metadata.</p>
                </div>
              </>
            )}
          </div>
        </aside>

        {mobilePanel && (
          <button
            className="drawer-backdrop"
            aria-label="Close panel"
            onClick={() => setMobilePanel(null)}
          />
        )}

        <nav className="mobile-workbench-nav" aria-label="Mobile workspace navigation">
          <button
            className={mobilePanel === "registry" ? "active" : ""}
            aria-pressed={mobilePanel === "registry"}
            onClick={() => setMobilePanel(mobilePanel === "registry" ? null : "registry")}
          >
            <Layers3 size={15} /> <span>Registry</span>
          </button>
          <button
            className={!mobilePanel ? "active" : ""}
            aria-pressed={!mobilePanel}
            onClick={() => setMobilePanel(null)}
          >
            <Box size={15} /> <span>Viewport</span>
          </button>
          <button
            className={mobilePanel === "inspector" ? "active" : ""}
            aria-pressed={mobilePanel === "inspector"}
            onClick={() => setMobilePanel(mobilePanel === "inspector" ? null : "inspector")}
          >
            <Eye size={15} /> <span>Inspector</span>
          </button>
        </nav>

        {/* BOTTOM ENGINEERING DOCK */}
        <div className="bottom-dock">
          <div className="dock-tabs">
            <button
              className={`dock-tab ${dockTab === "telemetry" ? "active" : ""}`}
              onClick={() => setDockTab("telemetry")}
            >
              TELEMETRY
            </button>
            <button
              className={`dock-tab ${dockTab === "timeline" ? "active" : ""}`}
              onClick={() => setDockTab("timeline")}
            >
              TIMELINE
            </button>
            <button
              className={`dock-tab ${dockTab === "radar" ? "active" : ""}`}
              onClick={() => setDockTab("radar")}
            >
              RADAR
            </button>
            <button
              className={`dock-tab ${dockTab === "fields" ? "active" : ""}`}
              onClick={() => setDockTab("fields")}
            >
              FIELDS
            </button>
            <button
              className={`dock-tab ${dockTab === "diagnostics" ? "active" : ""}`}
              onClick={() => setDockTab("diagnostics")}
            >
              DIAGNOSTICS
            </button>
          </div>

          <div className="dock-content">
            {dockTab === "telemetry" && (
              <>
                <div className="telemetry-row">
                  <div className="metric-card">
                    <small>{isMaritime ? "Speed" : "Altitude"}</small>
                    <strong>
                      {isMaritime
                        ? telemetryDisplaySample.speed.toFixed(0)
                        : Math.round(telemetryDisplaySample.altitude).toLocaleString("en-US")}
                    </strong>
                    <em>{isMaritime ? "kt" : "m"}</em>
                  </div>
                  <div className="metric-card">
                    <small>{isMaritime ? "Heading" : "Airspeed"}</small>
                    <strong>
                      {isMaritime
                        ? String(Math.round(telemetryDisplaySample.heading)).padStart(3, "0")
                        : telemetryDisplaySample.speed.toFixed(0)}
                    </strong>
                    <em>{isMaritime ? "°" : "kt"}</em>
                  </div>
                  <div className="metric-card">
                    <small>{isMaritime ? "Heave / Trim" : "Pitch / Roll"}</small>
                    <strong>
                      {isMaritime
                        ? telemetryDisplaySample.heave.toFixed(2)
                        : telemetryDisplaySample.pitch.toFixed(1)}
                    </strong>
                    <em>
                      {isMaritime
                        ? `TRIM ${telemetryDisplaySample.trim.toFixed(1)}°`
                        : `ROLL ${telemetryDisplaySample.roll.toFixed(1)}°`}
                    </em>
                  </div>
                </div>
                <ProvenanceDisclosure sample={telemetryDisplaySample} />

                <div className="dock-actions">
                  <span className="clock">
                    SAMPLE TIME{" "}
                    <strong>{new Date(telemetryDisplaySample.time).toLocaleTimeString()}</strong>
                  </span>

                  <button
                    className={`sim-btn ${simulation ? "running" : ""}`}
                    onClick={() => {
                      setTimelinePlaying(false);
                      setSimulationPaused(simulation);
                    }}
                  >
                    <Activity size={12} />
                    {simulation ? "PAUSE" : "RUN"}
                  </button>

                  <select
                    aria-label="Time scale"
                    value={simulationState.timeScale}
                    onChange={(e) =>
                      setTimeScale(Number(e.target.value) as 0.5 | 1 | 2)
                    }
                    style={{ height: 28, padding: "0 8px", fontSize: 10 }}
                  >
                    <option value="0.5">0.5×</option>
                    <option value="1">1×</option>
                    <option value="2">2×</option>
                  </select>

                  <span className="disclaimer">
                    {telemetryDisplaySample.origin === "simulated"
                      ? "Synthetic telemetry · not measured or operational data"
                      : telemetryDisplaySample.origin === "illustrative"
                        ? "Static illustrative defaults · not telemetry"
                        : "Measured source data · inspect provenance and validation"}
                  </span>
                </div>
              </>
            )}

            {dockTab === "timeline" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 8, minWidth: 0 }}>
                {timelineSample ? (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span className="clock">
                        SAMPLE <strong>{displayedTimelineIndex + 1}/{timelineSamples.length}</strong>
                      </span>
                      <span className="clock">
                        TIME <strong>{new Date(timelineSample.time).toLocaleTimeString()}</strong>
                      </span>
                      <span className={`origin-badge ${timelineSample.origin}`}>{timelineSample.origin}</span>
                      <div style={{ display: "flex", gap: 6, marginLeft: "auto" }}>
                        <button
                          className={`sim-btn ${timelinePlaying ? "running" : ""}`}
                          onClick={() => {
                            if (timelinePlaying) {
                              setTimelinePlaying(false);
                              return;
                            }
                            const snapshot = timelineSamples;
                            if (snapshot.length === 0) return;
                            const startIndex = timelineIndex < 0 || timelineIndex >= snapshot.length - 1
                              ? 0
                              : timelineIndex;
                            setTimelineIndex(startIndex);
                            setTimelineCursorSequence(snapshot[startIndex].sequence);
                            setTimelinePlaying(true);
                          }}
                          disabled={timelineSamples.length === 0}
                        >
                          <Activity size={12} /> {timelinePlaying ? "PAUSE" : "PLAY"}
                        </button>
                        <button
                          className="sim-btn"
                          onClick={() => {
                            setTimelinePlaying(false);
                            setTimelineCursorSequence(null);
                            setTimelineIndex(-1);
                          }}
                        >
                          LIVE
                        </button>
                      </div>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, timelineSamples.length - 1)}
                      value={displayedTimelineIndex}
                      disabled={timelineSamples.length < 2}
                      aria-label="Telemetry history position"
                      onChange={(event) => {
                        setTimelinePlaying(false);
                        const nextIndex = Number(event.target.value);
                        setTimelineIndex(nextIndex);
                        setTimelineCursorSequence(timelineSamples[nextIndex]?.sequence ?? null);
                      }}
                      style={{ width: "100%", accentColor: "var(--accent-cyan)", cursor: timelineSamples.length < 2 ? "not-allowed" : "pointer" }}
                    />

                    <div className="telemetry-row">
                      <div className="metric-card">
                        <small>Altitude</small>
                        <strong>{timelineSample.altitude.toFixed(0)}</strong>
                        <em>m</em>
                      </div>
                      <div className="metric-card">
                        <small>Speed</small>
                        <strong>{timelineSample.speed.toFixed(1)}</strong>
                        <em>kt</em>
                      </div>
                      <div className="metric-card">
                        <small>Heading</small>
                        <strong>{String(Math.round(timelineSample.heading)).padStart(3, "0")}</strong>
                        <em>°</em>
                      </div>
                      <div className="metric-card">
                        <small>Pitch / Roll</small>
                        <strong>{timelineSample.pitch.toFixed(1)}°</strong>
                        <em>ROLL {timelineSample.roll.toFixed(1)}°</em>
                      </div>
                      <div className="metric-card">
                        <small>Heave / Trim</small>
                        <strong>{timelineSample.heave.toFixed(2)}</strong>
                        <em>TRIM {timelineSample.trim.toFixed(1)}°</em>
                      </div>
                    </div>
                    <ProvenanceDisclosure sample={timelineSample} />
                    <p style={{ color: "var(--text-tertiary)", fontSize: 9, lineHeight: 1.4, margin: 0 }}>
                      Playback scrubs the recorded telemetry snapshots. It does not reconstruct a measured 3D pose or drive certified physical simulation.
                    </p>
                  </>
                ) : (
                  <div style={{ color: "var(--text-tertiary)", fontSize: 11, padding: 8 }}>
                    No history recorded. Run the demonstrative simulation to collect telemetry snapshots.
                    <p style={{ fontSize: 9, lineHeight: 1.4 }}>All values are synthetic and illustrative, not operational data.</p>
                  </div>
                )}
              </div>
            )}

            {dockTab === "radar" && <RadarScope />}
            {dockTab === "fields" && <ScientificFieldPanel />}

            {dockTab === "diagnostics" && (
              <div style={{ color: "var(--text-tertiary)", fontSize: 11, padding: 8 }}>
                <div className="prop-row">
                  <span className="prop-label">Renderer</span>
                  <span className="prop-value mono">Three.js r170</span>
                </div>
                <div className="prop-row">
                  <span className="prop-label">Frame budget</span>
                  <span className="prop-value mono">{fps !== null && fps > 0 ? `${(1000 / fps).toFixed(1)} ms` : "—"}</span>
                </div>
                <div className="prop-row">
                  <span className="prop-label">Data origin</span>
                  <span className="origin-badge illustrative">Illustrative</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Keep EngineeringWorkbench for simulation loop */}
      <EngineeringWorkbench />
    </div>
  );
}
