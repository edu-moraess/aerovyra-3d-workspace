import { describe, expect, it } from "vitest";
import { VISUALIZATION_LAYERS } from "../src/visualization/layers/layerDefinitions";

describe("Phase 03 visualization layer capabilities", () => {
  it("exposes explainability as an implemented foundation, not a locked placeholder", () => {
    const layer = VISUALIZATION_LAYERS.find((item) => item.id === "explainability");
    expect(layer).toBeDefined();
    expect(layer?.availability).toBe("foundation");
    expect(layer?.description).toContain("provenance");
  });

  it("does not imply sensor coverage is available without a declared field of view", () => {
    const layer = VISUALIZATION_LAYERS.find((item) => item.id === "sensors");
    expect(layer?.availability).toBe("foundation");
    expect(layer?.description).toContain("validated field-of-view");
  });

  it("exposes the validated scientific field importer as a foundation capability", () => {
    const layer = VISUALIZATION_LAYERS.find((item) => item.id === "physics");
    expect(layer?.availability).toBe("foundation");
    expect(layer?.description).toContain("vertex scalar/vector fields");
  });
});
