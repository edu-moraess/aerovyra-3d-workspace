import { describe, expect, it } from "vitest";
import { useWorkspaceStore, type TelemetrySample } from "../src/store/workspaceStore";
import { validateWorkspaceTelemetrySnapshot } from "../src/data/validation/workspaceTelemetryValidation";

describe("workspace telemetry snapshot validation", () => {
  it("attributes initial workspace values to an illustrative source", () => {
    const snapshot = useWorkspaceStore.getState().simulationState;
    expect(snapshot.origin).toBe("illustrative");
    expect(validateWorkspaceTelemetrySnapshot(snapshot)).toBe(true);
  });

  it("accepts a complete provenance-bearing simulated sample", () => {
    const timestamp = 1798480800000;
    const sample = {
      time: timestamp,
      receivedAt: timestamp,
      sequence: 42,
      altitude: 8200,
      speed: 580,
      heading: 274,
      pitch: 1.8,
      roll: -0.8,
      heave: 0,
      trim: 0,
      units: { altitude: "m", speed: "kt", heading: "deg", pitch: "deg", roll: "deg", heave: "m", trim: "deg" },
      origin: "simulated",
      schemaVersion: "telemetry.v1",
      provenance: {
        id: "prov-sim-42",
        sourceId: "aerovyra-simulation-FX-01",
        sourceType: "local-synthetic-simulation",
        origin: "simulated",
        createdAt: new Date(timestamp).toISOString(),
        receivedAt: new Date(timestamp).toISOString(),
        schemaVersion: "telemetry.v1",
        validationStatus: "valid",
        description: "Synthetic test sample; not measured telemetry.",
      },
    };
    expect(validateWorkspaceTelemetrySnapshot(sample)).toBe(true);
  });

  it("rejects missing units, mismatched origin and unsupported schemas", () => {
    const snapshot = useWorkspaceStore.getState().simulationState;
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, units: { speed: "kt" } })).toBe(false);
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, origin: "measured" })).toBe(false);
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, schemaVersion: "telemetry.v99" })).toBe(false);
  });

  it("rejects malformed units records without throwing", () => {
    const snapshot = useWorkspaceStore.getState().simulationState;
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, units: null })).toBe(false);
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, units: [] })).toBe(false);
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, units: { ...snapshot.units, speed: 42 } })).toBe(false);
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, units: { ...snapshot.units, extra: "x" } })).toBe(false);
  });

  it("rejects non-finite measurements and non-integer sequence numbers", () => {
    const snapshot = useWorkspaceStore.getState().simulationState;
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, speed: Number.NaN })).toBe(false);
    expect(validateWorkspaceTelemetrySnapshot({ ...snapshot, sequence: 1.5 })).toBe(false);
  });

  it("prevents invalid samples from entering the Zustand history", () => {
    const store = useWorkspaceStore.getState();
    store.setPlatform("aircraft");
    const initial = useWorkspaceStore.getState().simulationState;
    const timestamp = Date.now();
    const valid: TelemetrySample = {
      time: timestamp,
      receivedAt: timestamp,
      sequence: 9001,
      altitude: initial.altitude,
      speed: initial.speed,
      heading: initial.heading,
      pitch: initial.pitch,
      roll: initial.roll,
      heave: initial.heave,
      trim: initial.trim,
      units: initial.units,
      origin: "simulated",
      schemaVersion: "telemetry.v1",
      provenance: {
        id: "prov-store-boundary",
        sourceId: "unit-test",
        sourceType: "unit-test",
        origin: "simulated",
        createdAt: new Date(timestamp).toISOString(),
        receivedAt: new Date(timestamp).toISOString(),
        schemaVersion: "telemetry.v1",
        validationStatus: "valid",
      },
    };
    store.updateTelemetry(valid);
    expect(useWorkspaceStore.getState().simulationState.telemetryHistory).toHaveLength(1);
    store.updateTelemetry({ ...valid, sequence: 9002, speed: Number.NaN });
    expect(useWorkspaceStore.getState().simulationState.telemetryHistory).toHaveLength(1);
    useWorkspaceStore.getState().setPlatform("aircraft");
  });
});
