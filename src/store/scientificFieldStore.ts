import { create } from "zustand";
import type { ScientificFieldDataset } from "../domain/platforms/contracts";

type ScientificFieldState = {
  dataset: ScientificFieldDataset | null;
  setDataset: (dataset: ScientificFieldDataset | null) => void;
};

export const useScientificFieldStore = create<ScientificFieldState>((set) => ({
  dataset: null,
  setDataset: (dataset) => set({ dataset }),
}));
