import { create } from "zustand";
import {
  VISUALIZATION_LAYERS,
  type VisualizationLayerId,
} from "../visualization/layers/layerDefinitions";

type LayerState = {
  enabled: Record<VisualizationLayerId, boolean>;
  setEnabled: (id: VisualizationLayerId, enabled: boolean) => void;
  toggle: (id: VisualizationLayerId) => void;
  reset: () => void;
};

const defaults = (): Record<VisualizationLayerId, boolean> => ({
  geometry: true,
  physics: false,
  sensors: false,
  "dynamic-state": true,
  "domain-context": true,
  explainability: false,
});

export const useLayerStore = create<LayerState>((set) => ({
  enabled: defaults(),
  setEnabled: (id, enabled) =>
    set((state) => ({ enabled: { ...state.enabled, [id]: enabled } })),
  toggle: (id) =>
    set((state) => ({
      enabled: { ...state.enabled, [id]: !state.enabled[id] },
    })),
  reset: () => set({ enabled: defaults() }),
}));

export const LAYER_CATALOG = VISUALIZATION_LAYERS;
