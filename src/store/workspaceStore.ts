import { create } from "zustand";
import type { DataOrigin, ProvenanceRecord } from "../domain/platforms/contracts";
import { validateWorkspaceTelemetrySnapshot, type WorkspaceTelemetrySnapshot } from "../data/validation/workspaceTelemetryValidation";

export type View = "iso" | "top" | "bottom" | "front" | "back" | "left" | "right" | "focus";
export type CameraMode = "perspective" | "orthographic";
export type DisplayMode = "solid" | "wireframe";
export type ViewMode = "shaded" | "wireframe" | "xray" | "blueprint";
export type Platform = "aircraft" | "vessel" | "uav" | "usv" | "gripen-e" | "f35a" | "mq9b" | "quad-uav" | "frigate" | "patrol-vessel";
export type Domain = "aerial" | "maritime" | "model";
export type OverlayId = "dimensions" | "thrustVector" | "sensorCone" | "grid" | "radar" | "exploded" | "crossSection";

export type TelemetrySample = WorkspaceTelemetrySnapshot;
type SimulationState = TelemetrySample & {
  paused: boolean;
  timeScale: 0.5 | 1 | 2;
  telemetryHistory: TelemetrySample[];
};

type State = {
  view: View;
  camera: CameraMode;
  display: DisplayMode;
  viewMode: ViewMode;
  platform: Platform;
  domain: Domain;
  selectedEntity: string | null;
  selectedPart: string | null;
  hiddenParts: string[];
  soloPart: string | null;
  simulation: boolean;
  simulationState: SimulationState;
  timelineCursorSequence: number | null;
  overlays: Record<OverlayId, boolean>;
  exploded: number;
  night: boolean;
  setView: (view: View) => void;
  setCamera: (camera: CameraMode) => void;
  setDisplay: (display: DisplayMode) => void;
  setViewMode: (mode: ViewMode) => void;
  setPlatform: (platform: Platform) => void;
  setDomain: (domain: Domain) => void;
  setSelectedEntity: (entity: string | null) => void;
  setSelectedPart: (part: string | null) => void;
  togglePartVisibility: (part: string) => void;
  setSoloPart: (part: string | null) => void;
  setSimulation: (running: boolean) => void;
  setSimulationPaused: (paused: boolean) => void;
  setTimeScale: (scale: 0.5 | 1 | 2) => void;
  updateTelemetry: (sample: TelemetrySample) => void;
  setTimelineCursorSequence: (sequence: number | null) => void;
  setOverlay: (id: OverlayId, enabled: boolean) => void;
  toggleOverlay: (id: OverlayId) => void;
  setExploded: (value: number) => void;
  setNight: (night: boolean) => void;
};

const initialTime = Date.parse("2026-12-28T18:00:00.000Z");
const initialProvenance: ProvenanceRecord = {
  id: "prov-workspace-defaults",
  sourceId: "aerovyra-workspace-defaults",
  sourceType: "static-workspace-default",
  origin: "illustrative",
  createdAt: new Date(initialTime).toISOString(),
  receivedAt: new Date(initialTime).toISOString(),
  schemaVersion: "telemetry.v1",
  validationStatus: "valid",
  description: "Static initial display values for interface continuity; not measured or simulated telemetry.",
};
const initialTelemetry: SimulationState = {
  paused: true,
  time: initialTime,
  receivedAt: initialTime,
  sequence: 0,
  altitude: 8400,
  speed: 620,
  heading: 274,
  pitch: 2.4,
  roll: -1.2,
  heave: 0.18,
  trim: 1.1,
  units: { altitude: "m", speed: "kt", heading: "deg", pitch: "deg", roll: "deg", heave: "m", trim: "deg" },
  origin: "illustrative" satisfies DataOrigin,
  schemaVersion: "telemetry.v1",
  provenance: initialProvenance,
  timeScale: 1,
  telemetryHistory: [],
};
const initialOverlays: Record<OverlayId, boolean> = {
  dimensions: true, thrustVector: false, sensorCone: false, grid: true,
  radar: false, exploded: false, crossSection: false,
};
const domainFor = (platform: Platform): Domain =>
  platform === "vessel" || platform === "usv" || platform === "frigate" || platform === "patrol-vessel" ? "maritime" : "aerial";

export const useWorkspaceStore = create<State>((set) => ({
  view: "iso",
  camera: "perspective",
  display: "solid",
  viewMode: "shaded",
  platform: "aircraft",
  domain: "aerial",
  selectedEntity: "FX-01",
  selectedPart: null,
  hiddenParts: [],
  soloPart: null,
  simulation: false,
  simulationState: initialTelemetry,
  timelineCursorSequence: null,
  overlays: initialOverlays,
  exploded: 0,
  night: false,
  setView: (view) => set({ view }),
  setCamera: (camera) => set({ camera }),
  setDisplay: (display) => set({ display, viewMode: display === "wireframe" ? "wireframe" : "shaded" }),
  setViewMode: (viewMode) => set({ viewMode, display: viewMode === "wireframe" ? "wireframe" : "solid" }),
  setPlatform: (platform) => set((state) => ({
    platform,
    domain: domainFor(platform),
    selectedEntity: platform,
    selectedPart: null,
    hiddenParts: [],
    soloPart: null,
    view: "iso",
    exploded: 0,
    simulation: false,
    simulationState: { ...initialTelemetry, timeScale: state.simulationState.timeScale, telemetryHistory: [] },
    timelineCursorSequence: null,
  })),
  setDomain: (domain) => set({ domain }),
  setSelectedEntity: (selectedEntity) => set({ selectedEntity }),
  setSelectedPart: (selectedPart) => set({ selectedPart }),
  togglePartVisibility: (part) => set((state) => ({ hiddenParts: state.hiddenParts.includes(part) ? state.hiddenParts.filter((item) => item !== part) : [...state.hiddenParts, part], soloPart: null })),
  setSoloPart: (soloPart) => set({ soloPart }),
  setSimulation: (simulation) => set((state) => ({
    simulation,
    timelineCursorSequence: simulation ? null : state.timelineCursorSequence,
    simulationState: { ...state.simulationState, paused: !simulation },
  })),
  setSimulationPaused: (paused) => set((state) => ({
    simulationState: { ...state.simulationState, paused },
    simulation: !paused,
    timelineCursorSequence: paused ? state.timelineCursorSequence : null,
  })),
  setTimeScale: (timeScale) => set((state) => ({
    simulationState: { ...state.simulationState, timeScale },
  })),
  updateTelemetry: (sample) => {
    if (!validateWorkspaceTelemetrySnapshot(sample)) return;
    set((state) => ({
      simulationState: {
        ...state.simulationState,
        ...sample,
        telemetryHistory: [...state.simulationState.telemetryHistory, sample].slice(-48),
      },
    }));
  },
  setTimelineCursorSequence: (timelineCursorSequence) => set((state) => ({
    timelineCursorSequence,
    ...(timelineCursorSequence === null ? {} : {
      simulation: false,
      simulationState: { ...state.simulationState, paused: true },
    }),
  })),
  setOverlay: (id, enabled) => set((state) => ({ overlays: { ...state.overlays, [id]: enabled } })),
  toggleOverlay: (id) => set((state) => ({ overlays: { ...state.overlays, [id]: !state.overlays[id] } })),
  setExploded: (exploded) => set({ exploded: Math.max(0, Math.min(100, exploded)) }),
  setNight: (night) => set({ night }),
}));
