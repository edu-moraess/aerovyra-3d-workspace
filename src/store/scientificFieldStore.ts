import { create } from "zustand";
import type { ScientificFieldDataset } from "../domain/platforms/contracts";

export interface ScientificFieldDisplayRange {
  min: number;
  max: number;
}

type ScientificFieldState = {
  dataset: ScientificFieldDataset | null;
  displayRange: ScientificFieldDisplayRange | null;
  setDataset: (dataset: ScientificFieldDataset | null) => void;
  setDisplayRange: (range: ScientificFieldDisplayRange | null) => void;
};

export const useScientificFieldStore = create<ScientificFieldState>((set) => ({
  dataset: null,
  displayRange: null,
  setDataset: (dataset) => set({ dataset, displayRange: null }),
  setDisplayRange: (displayRange) => set({ displayRange }),
}));
