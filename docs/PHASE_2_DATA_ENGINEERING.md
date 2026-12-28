# AEROVYRA — Phase 02: Data & Engineering

- **Status:** Implementation baseline / in progress
- **Reference:** Architecture Baseline 1.0, Phase 2
- **Branch:** `feat/phase-2-data-engineering`
- **Base:** `main` at Phase 1 merge `2d18620ba0974b4d213fde75480de26438d91daa`

## 1. Objective

Make the workspace's engineering data explicit, versioned, validated, traceable and time-consistent. Phase 2 is not a CAD-tool expansion. It implements the official Architecture Baseline 1.0 Phase 2 scope:

1. Versioned schemas and runtime validation.
2. Provenance for every displayed scientific metric.
3. Mass properties with an explicit reference frame.
4. Synchronized timeline.
5. Visible distinction between measured, simulated and illustrative data.

## 2. Source audit — current baseline

| Area | Existing state | Gap to close |
|---|---|---|
| Domain contracts | `DataOrigin`, `ProvenanceRecord`, `MassProperties` and canonical `TelemetrySample` already exist in `src/domain/platforms/contracts.ts`. | Version identifiers are strings without a central version registry or compatibility policy. |
| Runtime validation | `platformValidation.ts` validates platform identity, components, sensors and provenance. | Optional `massProperties` is not validated; telemetry has no dedicated runtime validator. |
| Workspace telemetry | Zustand stores flat demonstration values and up to 48 history samples. | Workspace samples do not carry origin, schema version, sequence, receipt time or provenance. Initial values are not attributed. |
| Simulation source | `EngineeringWorkbench.tsx` generates synthetic values every 200 ms. | Generated samples do not carry a machine-readable source record or pass a schema-validation boundary. |
| Provenance UI | Platform and sensor provenance are partially visible in the Inspector. | Telemetry metrics do not expose their own provenance; origin styling is not consistently tied to the actual sample. |
| Mass properties | The domain contract supports mass, center of gravity, inertia and a reference frame. | No catalog entry supplies a validated mass dataset. The UI must report unavailable rather than fabricate values. |
| Timeline | The dock can scrub a local snapshot of telemetry history. | Cursor/playback state is local to `App.tsx`; the telemetry panel remains live while the timeline panel is historical. It is not a shared cursor. |
| Physics layer | The layer catalog marks Physics & Engineering as planned. | Enable only when the layer has truthful, sourced content; do not expose placeholder engineering values as data. |

## 3. Implementation slices

### 2.1 — Versioned data contracts and validation
- Centralize supported schema identifiers and versions.
- Add strict runtime validation for telemetry samples, provenance and optional mass properties.
- Reject malformed timestamps, non-finite numeric values, invalid confidence ranges, malformed vectors, missing units and unsupported schema versions.
- Validate at the data-store boundary; invalid samples must not enter history.
- Preserve the existing platform registry and all ten catalog entries.

### 2.2 — Provenance and origin semantics
- Attach origin, schema version, sequence, source identity, timestamps and provenance to every workspace telemetry sample.
- Mark the built-in simulation as `simulated`; mark static catalog/default values as `illustrative`.
- Reserve `measured` for a real, identified and validated source adapter. No such adapter is assumed in this phase.
- Provide one-interaction provenance disclosure for each metric group, including source, origin, timestamps, schema and validation status.
- Use the actual origin to render badges; do not hardcode every provenance badge as illustrative.

### 2.3 — Mass properties and reference frames
- Validate mass, center of gravity and optional inertia tensor for finite values and correct tuple lengths.
- Require an explicit reference frame and provenance for any supplied mass dataset.
- Surface the mass-properties availability and reference frame in the Inspector.
- Because the current catalog contains no sourced mass values, report `UNAVAILABLE`; do not estimate or infer mass, CG or inertia from procedural geometry.

### 2.4 — Synchronized timeline
- Move the selected timeline cursor into shared workspace state.
- Ensure the selected sample drives every telemetry readout, not only the timeline tab.
- Keep live-follow distinct from historical selection; return to live explicitly.
- Preserve sample identity by sequence/timestamp, not by an unstable array index alone.
- Label replay as synthetic/illustrative and do not imply it reconstructs a validated 3D pose.

## 4. Acceptance gates

| Gate | Acceptance |
|---|---|
| Schema | Supported schema versions are explicit; unknown versions and malformed samples are rejected. |
| Validation | Invalid telemetry and mass-property payloads cannot enter application state. |
| Provenance | 100% of scientific metrics displayed in the workspace expose their own source/origin/schema/validation/timestamp information in one interaction. |
| Origin | Measured, simulated and illustrative are distinguishable in the UI; current synthetic simulation is always marked simulated. |
| Mass properties | Any available value includes units, explicit frame and provenance; absent data is clearly unavailable, never fabricated. |
| Timeline | One shared cursor controls historical telemetry readouts; live-follow restores the newest sample. |
| Regression | All ten platform registry entries remain valid; Phase 1 geometry, HUD, FPS and responsive layout remain intact. |
| Verification | TypeScript production build, automated tests, desktop and mobile runtime checks are reported separately. |

## 5. Explicit exclusions

- No invented mass, center of gravity, inertia, aerodynamic or hydrodynamic coefficients.
- No claim of measured telemetry, real sensor feeds or operational connectivity.
- No FEA/CFD import pipeline in this phase.
- No changes to `.github/workflows/`.
- No deployment, merge or publication as part of the implementation branch until the phase passes its gates and is explicitly authorized.
- No change to the existing 200 ms simulation update cadence unless profiling or correctness requires it.

## 6. Completion evidence

The phase closeout must report changed files, schema versions, validation cases, test/build results, provenance coverage, timeline synchronization checks, mobile impact, unresolved limitations and the exact branch/commit SHA.