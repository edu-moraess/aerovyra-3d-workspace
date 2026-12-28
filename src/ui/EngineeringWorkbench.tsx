import { useEffect, useState } from "react";
import { Activity, ChevronDown, Pause, Play, SlidersHorizontal } from "lucide-react";
import { useWorkspaceStore, type OverlayId, type View, type ViewMode } from "../store/workspaceStore";

const cameras: { id: View; label: string }[] = [
  { id: "iso", label: "ISO" }, { id: "top", label: "TOP" }, { id: "bottom", label: "BASE" },
  { id: "front", label: "FRONT" }, { id: "back", label: "REAR" }, { id: "left", label: "LEFT" }, { id: "right", label: "RIGHT" }, { id: "focus", label: "FOCUS" },
];
const modes: { id: ViewMode; label: string }[] = [
  { id: "shaded", label: "SHADED" }, { id: "wireframe", label: "WIREFRAME" },
  { id: "xray", label: "X-RAY" }, { id: "blueprint", label: "BLUEPRINT" },
];
const overlayItems: { id: OverlayId; label: string; description: string }[] = [
  { id: "grid", label: "Engineering grid", description: "Faded reference plane" },
  { id: "dimensions", label: "Dimensions", description: "Illustrative envelope callouts" },
  { id: "thrustVector", label: "Thrust vector", description: "Visual propulsion axis" },
  { id: "sensorCone", label: "Sensor volume", description: "Illustrative coverage cone" },
  { id: "radar", label: "Radar sweep", description: "Animated visualization sweep" },
  { id: "exploded", label: "Exploded assembly", description: "Component separation readout" },
  { id: "crossSection", label: "Section plane", description: "Reference clipping plane" },
];

function Sparkline({ values }: { values: number[] }) {
  const points = values.length ? values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${28 - Math.max(0, Math.min(1, v)) * 24}`).join(" ") : "0,18 100,18";
  return <svg className="telemetry-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} fill="none" stroke="#22d3ee" strokeWidth="1.7" vectorEffect="non-scaling-stroke" /></svg>;
}

export default function EngineeringWorkbench() {
  const [overlayOpen, setOverlayOpen] = useState(false);
  const view = useWorkspaceStore((s) => s.view);
  const setView = useWorkspaceStore((s) => s.setView);
  const viewMode = useWorkspaceStore((s) => s.viewMode);
  const setViewMode = useWorkspaceStore((s) => s.setViewMode);
  const overlays = useWorkspaceStore((s) => s.overlays);
  const toggleOverlay = useWorkspaceStore((s) => s.toggleOverlay);
  const exploded = useWorkspaceStore((s) => s.exploded);
  const setExploded = useWorkspaceStore((s) => s.setExploded);
  const simulation = useWorkspaceStore((s) => s.simulation);
  const setSimulationPaused = useWorkspaceStore((s) => s.setSimulationPaused);
  const telemetry = useWorkspaceStore((s) => s.simulationState);
  const setTimeScale = useWorkspaceStore((s) => s.setTimeScale);
  const updateTelemetry = useWorkspaceStore((s) => s.updateTelemetry);
  const [missionSeconds, setMissionSeconds] = useState(0);
  useEffect(() => {
    if (!simulation) return;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const state = useWorkspaceStore.getState().simulationState;
      const t = ((Date.now() - started) / 1000) * state.timeScale;
      setMissionSeconds((value) => value + 0.5 * state.timeScale);
      updateTelemetry({
        time: t,
        altitude: Math.max(0, 8400 + Math.sin(t * 0.16) * 42),
        speed: Math.max(0, 620 + Math.sin(t * 0.22) * 18),
        heading: (274 + Math.sin(t * 0.08) * 3 + 360) % 360,
        pitch: 2.4 + Math.sin(t * 0.42) * 1.1,
        roll: -1.2 + Math.sin(t * 0.31) * 1.8,
        heave: 0.18 + Math.sin(t * 0.72) * 0.11,
        trim: 1.1 + Math.sin(t * 0.19) * 0.4,
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [simulation, updateTelemetry]);
  const maritime = useWorkspaceStore((s) => s.domain === "maritime");
  const speedHistory = telemetry.telemetryHistory.map((sample) => sample.speed / 900);
  return <>
    <div className="viewmode-bar" role="group" aria-label="Rendering mode">
      {modes.map((mode) => <button key={mode.id} className={viewMode === mode.id ? "active" : ""} onClick={() => setViewMode(mode.id)}>{mode.label}</button>)}
    </div>
    <div className="engineering-tools">
      <button className={overlayOpen ? "active" : ""} onClick={() => setOverlayOpen((open) => !open)} aria-expanded={overlayOpen}><SlidersHorizontal size={13} /> OVERLAYS <ChevronDown size={12} /></button>
      {overlayOpen && <div className="overlay-menu">
        <div className="overlay-menu-title">ENGINEERING OVERLAYS <small>VISUAL LAYERS</small></div>
        {overlayItems.map((item) => <button key={item.id} className="overlay-option" onClick={() => { toggleOverlay(item.id); if (item.id === "exploded" && overlays.exploded) setExploded(0); }}><span className={overlays[item.id] ? "check checked" : "check"}>{overlays[item.id] ? "✓" : ""}</span><span><b>{item.label}</b><small>{item.description}</small></span></button>)}
        {overlays.exploded && <label className="exploded-control">ASSEMBLY SEPARATION <b>{exploded}%</b><input type="range" min="0" max="100" value={exploded} onChange={(event) => setExploded(Number(event.target.value))} /></label>}
      </div>}
    </div>
    <div className="camera-dock">
      {cameras.map((camera) => <button key={camera.id} className={view === camera.id ? "active" : ""} onClick={() => setView(camera.id)}>{camera.label}</button>)}
    </div>
    <section className="telemetry-dock">
      <div className="telemetry-heading"><span><Activity size={13} /> LIVE TELEMETRY</span><small><i /> LINK NOMINAL <b>SIMULATED</b></small></div>
      <div className="telemetry-grid">
        <div className="metric"><small>{maritime ? "SPEED" : "ALTITUDE"}</small><strong>{maritime ? telemetry.speed.toFixed(0) : telemetry.altitude.toLocaleString("en-US")}</strong><em>{maritime ? "kt" : "m"}</em><Sparkline values={speedHistory} /></div>
        <div className="metric"><small>{maritime ? "HEADING" : "AIRSPEED"}</small><strong>{maritime ? String(Math.round(telemetry.heading)).padStart(3, "0") : telemetry.speed.toFixed(0)}</strong><em>{maritime ? "°" : "kt"}</em><Sparkline values={speedHistory} /></div>
        <div className="metric"><small>{maritime ? "HEAVE / TRIM" : "PITCH / ROLL"}</small><strong>{maritime ? telemetry.heave.toFixed(2) : telemetry.pitch.toFixed(1)}</strong><em>{maritime ? "m" : "°"}</em><small className="metric-secondary">{maritime ? `TRIM ${telemetry.trim.toFixed(1)}°` : `ROLL ${telemetry.roll.toFixed(1)}°`}</small></div>
      </div>
      <div className="telemetry-actions"><span>MISSION CLOCK <b>{new Date(missionSeconds * 1000).toISOString().slice(11, 19)}</b></span><button className={simulation ? "running" : ""} onClick={() => setSimulationPaused(simulation)}>{simulation ? <Pause size={12} /> : <Play size={12} />}{simulation ? "PAUSE" : "RUN"}</button><select aria-label="Simulation time scale" value={telemetry.timeScale} onChange={(event) => setTimeScale(Number(event.target.value) as 0.5 | 1 | 2)}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></div>
      <p className="telemetry-disclaimer">Synthetic telemetry · illustrative visualization only · not operational data</p>
    </section>
  </>;
}
