import { create } from "zustand";

export type View = "iso" | "top" | "bottom" | "front" | "back" | "left" | "right" | "focus";
export type CameraMode = "perspective" | "orthographic";
export type DisplayMode = "solid" | "wireframe";
export type ViewMode = "shaded" | "wireframe" | "xray" | "blueprint";
export type Platform = "aircraft" | "vessel" | "uav" | "usv" | "gripen-e" | "f35a" | "mq9b" | "quad-uav" | "frigate" | "patrol-vessel";
export type Domain = "aerial" | "maritime" | "model";
export type OverlayId = "dimensions" | "thrustVector" | "sensorCone" | "grid" | "radar" | "exploded" | "crossSection";

type TelemetrySample = { time: number; altitude: number; speed: number; heading: number; pitch: number; roll: number; heave: number; trim: number };
type SimulationState = { paused: boolean; altitude: number; speed: number; heading: number; pitch: number; roll: number; heave: number; trim: number; timeScale: 0.5 | 1 | 2; telemetryHistory: TelemetrySample[] };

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
  setOverlay: (id: OverlayId, enabled: boolean) => void;
  toggleOverlay: (id: OverlayId) => void;
  setExploded: (value: number) => void;
  setNight: (night: boolean) => void;
};

const initialTelemetry: SimulationState = {
  paused: true, altitude: 8400, speed: 620, heading: 274, pitch: 2.4, roll: -1.2,
  heave: 0.18, trim: 1.1, timeScale: 1, telemetryHistory: [],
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
  })),
  setDomain: (domain) => set({ domain }),
  setSelectedEntity: (selectedEntity) => set({ selectedEntity }),
  setSelectedPart: (selectedPart) => set({ selectedPart }),
  togglePartVisibility: (part) => set((state) => ({ hiddenParts: state.hiddenParts.includes(part) ? state.hiddenParts.filter((item) => item !== part) : [...state.hiddenParts, part], soloPart: null })),
  setSoloPart: (soloPart) => set({ soloPart }),
  setSimulation: (simulation) => set((state) => ({
    simulation,
    simulationState: { ...state.simulationState, paused: !simulation },
  })),
  setSimulationPaused: (paused) => set((state) => ({
    simulationState: { ...state.simulationState, paused },
    simulation: !paused,
  })),
  setTimeScale: (timeScale) => set((state) => ({
    simulationState: { ...state.simulationState, timeScale },
  })),
  updateTelemetry: (sample) => set((state) => ({
    simulationState: {
      ...state.simulationState,
      ...sample,
      telemetryHistory: [...state.simulationState.telemetryHistory, sample].slice(-48),
    },
  })),
  setOverlay: (id, enabled) => set((state) => ({ overlays: { ...state.overlays, [id]: enabled } })),
  toggleOverlay: (id) => set((state) => ({ overlays: { ...state.overlays, [id]: !state.overlays[id] } })),
  setExploded: (exploded) => set({ exploded: Math.max(0, Math.min(100, exploded)) }),
  setNight: (night) => set({ night }),
}));
