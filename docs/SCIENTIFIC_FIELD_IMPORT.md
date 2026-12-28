# AEROVYRA scientific-field JSON import

The current importer accepts one JSON envelope:

\`\`\`json
{
  "format": "aerovyra.scientific-field",
  "dataset": {
    "id": "pressure-field-001",
    "meshId": "fuselage",
    "association": "vertex",
    "fieldName": "pressure",
    "valueType": "scalar",
    "entityCount": 4,
    "values": [100000, 101000, 102000, 103000],
    "unit": "Pa",
    "coordinateFrame": "BODY",
    "solver": "OpenFOAM",
    "solverVersion": "source-version",
    "sourceFile": "pressure-field.json",
    "checksumSha256": "<64-character SHA-256>",
    "meshGeometrySha256": "<64-character SHA-256 of ordered mesh positions and indices>",
    "schemaVersion": "scientific-field.v1",
    "provenance": {
      "id": "provenance-pressure-001",
      "sourceId": "solver-export-run-id",
      "sourceType": "solver-export",
      "origin": "measured",
      "createdAt": "2026-12-28T12:00:00Z",
      "receivedAt": "2026-12-28T12:00:00Z",
      "schemaVersion": "scientific-field.v1",
      "validationStatus": "valid",
      "description": "Describe the source, run and any limitations."
    }
  }
}
\`\`\`

## Payload checksum

`checksumSha256` is SHA-256 over the UTF-8 bytes of `JSON.stringify(dataset.values)`, not over the complete JSON file. Generate it after the numeric values array has been finalized. Example in Node.js:

\`\`\`js
import { createHash } from "node:crypto";

const values = [100000, 101000, 102000, 103000];
const checksumSha256 = createHash("sha256")
  .update(JSON.stringify(values), "utf8")
  .digest("hex");
\`\`\`

## Mesh binding and rendering

- `meshId` must exactly equal a mesh node name inside the active \`platform-assembly\`.
- For vertex association, \`entityCount\` must exactly equal that mesh's Three.js position attribute count.
- Scalar fields map values directly to colors.
- Vector3 values are flattened in XYZ order and visualized by vector magnitude.
- The FIELDS panel provides display minimum/maximum controls and auto-range reset. The viewport shows the selected range, unit and provenance origin.
- Cell association is validated and retained as metadata, but is not rendered in this increment.

## Limits

- Maximum file size: 32 MiB. Maximum entity count: 1,000,000.
- Values must be finite; missing/NaN/Infinity values are rejected rather than interpolated.
- Only this JSON envelope is supported. VTK/VTU, CGNS and EnSight readers are not included.
- Mesh remapping, solver execution and automatic coordinate transforms are not included.
- Checksum verification establishes payload integrity only. It does not certify the solver, mesh, boundary conditions or engineering result.
- Imported data is held in browser session state and is not persisted or uploaded to a backend.

## Geometry fingerprint

The optional `meshGeometrySha256` field is required for viewport rendering. It is SHA-256 over UTF-8 `JSON.stringify({ positions, indices })`, where `positions` is the active mesh's ordered XYZ position triples flattened into a number array and `indices` is its ordered index array (or `null` for non-indexed geometry). This detects vertex reordering and index-topology changes. The importer still accepts older envelopes for metadata inspection, but they will not color the model until this fingerprint is supplied. A matching fingerprint establishes structural correspondence only; it does not validate units, coordinate frames, solver setup or engineering correctness.

### Generating the mesh fingerprint outside the viewer

When exporting a dataset, compute the fingerprint from the exact mesh arrays that the field values use. Example in Node.js:

```js
import { createHash } from "node:crypto";

const positions = [
  0, 0, 0,
  1, 0, 0,
  0, 1, 0,
]; // ordered XYZ triples
const indices = [0, 1, 2]; // use null for non-indexed geometry
const meshGeometrySha256 = createHash("sha256")
  .update(JSON.stringify({ positions, indices }), "utf8")
  .digest("hex");
```

Do not reorder, quantize, transform or round the arrays between fingerprint generation and import. The fingerprint must be calculated from the exact geometry representation loaded by the viewer.
