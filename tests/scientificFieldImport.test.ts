import { describe, expect, it } from "vitest";
import { parseScientificFieldFile, sha256Hex } from "../src/data/scientificField/scientificFieldImport";
import { createScientificFieldColorAttribute, getScalarRange, scalarValues } from "../src/visualization/scientific/scientificFieldColors";
import { scientificMeshGeometrySha256 } from "../src/visualization/scientific/scientificMeshFingerprint";
import type { ScientificFieldDataset } from "../src/domain/platforms/contracts";

const fixture = {
  id: "pressure-field-test",
  meshId: "fuselage",
  association: "vertex" as const,
  fieldName: "pressure",
  valueType: "scalar" as const,
  entityCount: 4,
  values: [100000, 101000, 102000, 103000],
  unit: "Pa",
  coordinateFrame: "BODY",
  solver: "OpenFOAM",
  solverVersion: "fixture",
  sourceFile: "pressure.json",
  checksumSha256: "",
  schemaVersion: "scientific-field.v1" as const,
  provenance: {
    id: "prov-pressure-test",
    sourceId: "fixture",
    sourceType: "solver-export",
    origin: "simulated" as const,
    createdAt: "2026-12-28T12:00:00Z",
    receivedAt: "2026-12-28T12:00:00Z",
    schemaVersion: "scientific-field.v1",
    validationStatus: "valid" as const,
    description: "Synthetic unit test; not an engineering result.",
  },
};

async function envelopeFor(dataset: typeof fixture) {
  const checksumSha256 = await sha256Hex(JSON.stringify(dataset.values));
  return JSON.stringify({
    format: "aerovyra.scientific-field",
    dataset: { ...dataset, checksumSha256 },
  });
}

describe("scientific field JSON import", () => {
  it("imports a valid envelope after verifying the canonical values checksum", async () => {
    const parsed = await parseScientificFieldFile(await envelopeFor(fixture), "pressure.json");
    expect(parsed.id).toBe(fixture.id);
    expect(parsed.checksumSha256).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects a payload whose values were changed after checksum creation", async () => {
    const json = await envelopeFor(fixture);
    const altered = json.replace("103000", "103001");
    await expect(parseScientificFieldFile(altered, "pressure.json")).rejects.toThrow(/SHA-256 mismatch/);
  });

  it("rejects filename mismatch and unsupported envelope formats", async () => {
    const json = await envelopeFor(fixture);
    await expect(parseScientificFieldFile(json, "other.json")).rejects.toThrow(/filename/);
    await expect(parseScientificFieldFile(json.replace("aerovyra.scientific-field", "other"), "pressure.json")).rejects.toThrow(/Unsupported format/);
  });

  it("rejects files above the import size limit before parsing", async () => {
    await expect(parseScientificFieldFile(" ".repeat(32 * 1024 * 1024 + 1), "large.json")).rejects.toThrow(/32 MiB/);
  });
});

describe("scientific field color mapping", () => {
  it("maps scalar values to one RGB triplet per vertex", () => {
    const colors = createScientificFieldColorAttribute([0, 1, 2]);
    expect(colors.count).toBe(3);
    expect(colors.itemSize).toBe(3);
  });

  it("converts vector fields to magnitudes for scalar coloring", () => {
    const vector: ScientificFieldDataset = {
      ...fixture,
      valueType: "vector3",
      values: [3, 4, 0, 0, 0, 2, 1, 2, 2, 0, 0, 0],
      entityCount: 4,
    };
    expect(scalarValues(vector)).toEqual([5, 2, 3, 0]);
  });

  it("rejects non-finite values in the color mapping", () => {
    expect(() => createScientificFieldColorAttribute([1, Number.NaN])).toThrow(/finite/);
  });

  it("supports explicit display ranges and clamps values outside the range", () => {
    const colors = createScientificFieldColorAttribute([0, 5, 10], { min: 2, max: 8 });
    expect(colors.count).toBe(3);
    expect(getScalarRange([3, -2, 7])).toEqual({ min: -2, max: 7 });
  });
});

describe("scientific mesh geometry fingerprint", () => {
  it("is deterministic for the same ordered geometry", async () => {
    const first = await scientificMeshGeometrySha256([0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2]);
    const second = await scientificMeshGeometrySha256([0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2]);
    expect(first).toBe(second);
    expect(first).toMatch(/^[a-f0-9]{64}$/);
  });

  it("detects reordered vertices and changed topology", async () => {
    const baseline = await scientificMeshGeometrySha256([0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2]);
    const reordered = await scientificMeshGeometrySha256([1, 0, 0, 0, 0, 0, 0, 1, 0], [1, 0, 2]);
    const changedTopology = await scientificMeshGeometrySha256([0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 2, 1]);
    expect(reordered).not.toBe(baseline);
    expect(changedTopology).not.toBe(baseline);
  });

  it("rejects malformed positions and out-of-range indices", async () => {
    await expect(scientificMeshGeometrySha256([0, 0], null)).rejects.toThrow(/finite XYZ/);
    await expect(scientificMeshGeometrySha256([0, 0, 0], [0, 1])).rejects.toThrow(/valid indices/);
  });
});
