import { describe, expect, it } from "vitest";
import type { TelemetrySample } from "../src/domain/platforms/contracts";
import { validateMassProperties } from "../src/data/validation/platformValidation";
import { validateTelemetrySample } from "../src/data/validation/telemetryValidation";

const provenance = {
  id: "prov-test-1",
  sourceId: "test-fixture",
  sourceType: "unit-test",
  origin: "simulated" as const,
  createdAt: "2026-12-28T12:00:00.000Z",
  receivedAt: "2026-12-28T12:00:00.000Z",
  schemaVersion: "telemetry.v1",
  validationStatus: "valid" as const,
  description: "Synthetic fixture used only for validator tests.",
};

const validSample: TelemetrySample = {
  platformId: "FX-01",
  subsystemId: "flight-control",
  timestamp: 1798462800000,
  receivedAt: 1798462800010,
  sequence: 1,
  origin: "simulated",
  schemaVersion: "telemetry.v1",
  units: { position: "m", velocity: "m/s", attitude: "rad" },
  coordinateSystem: "BODY",
  state: {
    position: [0, 1, 2],
    attitude: [0, 0, 0],
    velocity: [10, 0, 0],
    angularRate: [0, 0, 0],
  },
  quality: { valid: true, confidence: 1, sourceId: "test-fixture" },
  provenance,
};

describe("telemetry runtime schema", () => {
  it("accepts a complete supported telemetry.v1 sample", () => {
    expect(validateTelemetrySample(validSample)).toBe(true);
  });

  it("rejects unknown schema versions", () => {
    expect(validateTelemetrySample({ ...validSample, schemaVersion: "telemetry.v99" })).toBe(false);
  });

  it("rejects a provenance/schema version mismatch", () => {
    expect(validateTelemetrySample({
      ...validSample,
      provenance: { ...provenance, schemaVersion: "telemetry.v2" },
    })).toBe(false);
  });

  it("rejects non-finite vectors and malformed units", () => {
    expect(validateTelemetrySample({
      ...validSample,
      state: { ...validSample.state, velocity: [10, Number.NaN, 0] },
    })).toBe(false);
    expect(validateTelemetrySample({ ...validSample, units: { speed: "" } })).toBe(false);
  });

  it("rejects confidence outside the normalized interval", () => {
    expect(validateTelemetrySample({
      ...validSample,
      quality: { ...validSample.quality, confidence: 1.01 },
    })).toBe(false);
  });
});

describe("mass properties runtime validation", () => {
  const validMassProperties = {
    massKg: 1200,
    centerOfGravityM: [0, 0.2, -0.1],
    inertiaKgM2: [900, 1200, 1500, 0, 0, 0],
    referenceFrame: "BODY",
    provenance: { ...provenance, schemaVersion: "platform.v1" },
  };

  it("accepts finite mass properties with an explicit frame and provenance", () => {
    expect(validateMassProperties(validMassProperties)).toBe(true);
  });

  it("rejects invalid mass, vectors, inertia and missing frame", () => {
    expect(validateMassProperties({ ...validMassProperties, massKg: 0 })).toBe(false);
    expect(validateMassProperties({ ...validMassProperties, centerOfGravityM: [0, 1] })).toBe(false);
    expect(validateMassProperties({ ...validMassProperties, inertiaKgM2: [1, 2, 3] })).toBe(false);
    expect(validateMassProperties({ ...validMassProperties, referenceFrame: "" })).toBe(false);
  });
});
