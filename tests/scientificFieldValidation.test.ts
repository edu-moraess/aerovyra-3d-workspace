import { describe, expect, it } from "vitest";
import { validateScientificFieldDataset } from "../src/data/validation/platformValidation";
import type { ScientificFieldDataset } from "../src/domain/platforms/contracts";

const fixture: ScientificFieldDataset = {
  id: "field-pressure-001",
  meshId: "mesh-wing-demo",
  association: "vertex",
  fieldName: "pressure",
  valueType: "scalar",
  entityCount: 4,
  values: [101325, 101280, 101190, 101100],
  unit: "Pa",
  coordinateFrame: "BODY",
  solver: "OpenFOAM",
  solverVersion: "fixture-version",
  sourceFile: "pressure.vtu",
  checksumSha256: "a".repeat(64),
  schemaVersion: "scientific-field.v1",
  provenance: {
    id: "prov-field-001",
    sourceId: "unit-test-dataset",
    sourceType: "solver-export",
    origin: "simulated",
    createdAt: "2026-12-28T12:00:00Z",
    receivedAt: "2026-12-28T12:00:00Z",
    schemaVersion: "scientific-field.v1",
    validationStatus: "valid",
    description: "Synthetic unit-test fixture; not an engineering result.",
  },
};

describe("scientific field dataset contract", () => {
  it("accepts provenance-bearing scalar fields with matching mesh cardinality", () => {
    expect(validateScientificFieldDataset(fixture)).toBe(true);
  });

  it("accepts vector fields only when all three components exist per entity", () => {
    const vector: ScientificFieldDataset = {
      ...fixture,
      valueType: "vector3",
      values: [1, 0, 0, 0, 1, 0, 0, 0, 1, -1, 0, 0],
    };
    expect(validateScientificFieldDataset(vector)).toBe(true);
    expect(validateScientificFieldDataset({ ...vector, values: [1, 2, 3] })).toBe(false);
  });

  it.each([
    [{ ...fixture, entityCount: 3 }],
    [{ ...fixture, values: [1, 2, Number.NaN, 4] }],
    [{ ...fixture, unit: "" }],
    [{ ...fixture, association: "face" }],
    [{ ...fixture, checksumSha256: "not-a-checksum" }],
    [{ ...fixture, schemaVersion: "scientific-field.v99" }],
    [{ ...fixture, provenance: { ...fixture.provenance, schemaVersion: "platform.v1" } }],
  ])("rejects incomplete or inconsistent scientific field metadata %j", (candidate) => {
    expect(validateScientificFieldDataset(candidate)).toBe(false);
  });
});
