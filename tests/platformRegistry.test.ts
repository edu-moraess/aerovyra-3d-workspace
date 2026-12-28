import { describe, expect, it } from "vitest";
import { PLATFORM_REGISTRY } from "../src/domain/platforms/registry";
import { PLATFORM_FORWARD_AXIS } from "../src/core/platformGeometry";
import {
  validatePlatformDefinition,
  validatePlatformRegistry,
  validateProvenance,
} from "../src/data/validation/platformValidation";

describe("AEROVYRA platform registry", () => {
  it("contains the four baseline platform identities", () => {
    expect(PLATFORM_REGISTRY.map((platform) => platform.id)).toEqual([
      "FX-01",
      "UAV-02",
      "NV-01",
      "USV-03",
      "GRIPEN-E",
      "F-35A",
      "MQ-9B",
      "QUAD-UAV",
      "FRIGATE-01",
      "OPV-01",
    ]);
  });

  it("defines a canonical longitudinal axis for every workspace platform", () => {
    expect(Object.keys(PLATFORM_FORWARD_AXIS).sort()).toEqual([
      "aircraft", "f35a", "frigate", "gripen-e", "mq9b",
      "patrol-vessel", "quad-uav", "usv", "uav", "vessel",
    ]);
    expect(Object.values(PLATFORM_FORWARD_AXIS).every((axis) => axis === "+Z" || axis === "-Z")).toBe(true);
    expect(PLATFORM_REGISTRY).toHaveLength(10);
    expect(PLATFORM_REGISTRY.map((platform) => platform.id)).toContain("FRIGATE-01");
  });

  it("validates every catalog entry", () => {
    expect(validatePlatformRegistry(PLATFORM_REGISTRY)).toEqual({
      valid: true,
      invalidIds: [],
    });
    for (const platform of PLATFORM_REGISTRY) {
      expect(validatePlatformDefinition(platform)).toBe(true);
    }
  });

  it("rejects provenance confidence outside the normalized range", () => {
    const provenance = {
      id: "p-1",
      sourceId: "test",
      sourceType: "unit-test",
      origin: "illustrative",
      createdAt: "2026-12-28T13:00:00-03:00",
      receivedAt: "2026-12-28T13:00:00-03:00",
      schemaVersion: "test.v1",
      validationStatus: "valid",
      confidence: 1.2,
    };
    expect(validateProvenance(provenance)).toBe(false);
  });

  it("rejects duplicate platform IDs", () => {
    const result = validatePlatformRegistry([
      PLATFORM_REGISTRY[0],
      PLATFORM_REGISTRY[0],
    ]);
    expect(result.valid).toBe(false);
    expect(result.invalidIds).toContain("FX-01");
  });
});
