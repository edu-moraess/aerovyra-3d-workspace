import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { validateSensorFov } from "../src/data/validation/platformValidation";
import { buildSensorFovGeometry } from "../src/visualization/sensors/sensorFovGeometry";
import type { SensorDefinition } from "../src/domain/platforms/contracts";

const validFov = {
  horizontalAngleDeg: 60,
  verticalAngleDeg: 30,
  maxRangeM: 20,
  boresightAxis: [0, 0, -1] as [number, number, number],
  coordinateFrame: "sensor-local" as const,
};

const sensor: SensorDefinition = {
  id: "sensor-test",
  componentId: "component-test",
  type: "optical",
  position: [1, 2, 3],
  orientation: [0, 0, 0],
  orientationFormat: "euler",
  fov: validFov,
  status: "unknown",
  provenance: {
    id: "prov-test",
    sourceId: "test-fixture",
    sourceType: "unit-test",
    origin: "illustrative",
    createdAt: "2026-12-28T12:00:00Z",
    receivedAt: "2026-12-28T12:00:00Z",
    schemaVersion: "platform.v1",
    validationStatus: "valid",
  },
};

describe("sensor FOV contract", () => {
  it("accepts explicit angles, metric range, local boresight and frame", () => {
    expect(validateSensorFov(validFov)).toBe(true);
  });

  it.each([
    [{ ...validFov, horizontalAngleDeg: 0 }],
    [{ ...validFov, horizontalAngleDeg: 180 }],
    [{ ...validFov, verticalAngleDeg: Number.NaN }],
    [{ ...validFov, maxRangeM: 0 }],
    [{ ...validFov, maxRangeM: Number.POSITIVE_INFINITY }],
    [{ ...validFov, boresightAxis: [0, 0, 0] }],
    [{ ...validFov, boresightAxis: [0, 1] }],
    [{ ...validFov, coordinateFrame: "BODY" }],
    [{ ...validFov, unknown: true }],
  ])("rejects invalid FOV declaration %j", (candidate) => {
    expect(validateSensorFov(candidate)).toBe(false);
  });

  it("builds a bounded four-sided volume using metric range", () => {
    const geometry = buildSensorFovGeometry(sensor);
    expect(geometry).not.toBeNull();
    const position = geometry!.getAttribute("position");
    expect(position.count).toBe(5);
    const rangeVertex = new Vector3().fromBufferAttribute(position, 1);
    expect(rangeVertex.length()).toBeCloseTo(Math.hypot(20, 20 * Math.tan(Math.PI / 6), 20 * Math.tan(Math.PI / 12)), 4);
    geometry!.dispose();
  });

  it("rotates the field-of-view volume by the sensor's declared orientation", () => {
    const rotated: SensorDefinition = {
      ...sensor,
      orientation: [0, Math.PI / 2, 0],
    };
    const geometry = buildSensorFovGeometry(rotated);
    const position = geometry!.getAttribute("position");
    const firstCorner = new (await import("three")).Vector3().fromBufferAttribute(position, 1);
    expect(firstCorner.x).not.toBeCloseTo(0, 4);
    geometry!.dispose();
  });
});
