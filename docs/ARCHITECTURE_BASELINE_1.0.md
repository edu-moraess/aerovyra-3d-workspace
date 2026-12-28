# AEROVYRA Architecture Baseline 1.0

- **Status:** Architecture baseline
- **Reference date:** 2026-12-28
- **Scope:** Multilayer visualization, platform contracts, interface architecture and implementation roadmap
- **Authority:** This document is the engineering reference for feature acceptance.

## 1. Inviolable principles

1. Geometry is the foundation: meshes are hierarchical and semantically labeled.
2. Data gives meaning: every displayed metric or state declares origin, units, timestamps and provenance.
3. Visualization explains: layers reduce ambiguity rather than decorate the viewport.
4. Simulation validates assumptions: scenarios are reproducible and visibly distinct from measured data.
5. Separation of concerns: domain, data, rendering and presentation remain independent.

All visualization layers consume one shared, time-indexed platform/scenario state.

## 2. Visualization stack

| Layer | Responsibility | Priority |
|---|---|---|
| 6 — Explainability | Callouts, rationale, annotations, Explain Mode | Must-have |
| 5 — Domain Context | Air, maritime, uncrewed domains and environment | Must-have |
| 4 — Dynamic State | Pose, velocity, acceleration and timeline | Must-have |
| 3 — Sensor Visualization | Sensor identity, status, FOV and occlusion | Should-have |
| 2 — Physics & Engineering | Mass properties and imported FEA/CFD results | Should-have |
| 1 — Geometry | Mesh hierarchy, materials, LOD and inspection | Must-have |

Shared platform, provenance and scenario contracts are the source of truth for every layer.

## 3. Data contracts

The canonical TypeScript contracts live in `src/domain/platforms/contracts.ts`.

Required concepts:
- `DataOrigin`: measured, simulated or illustrative.
- `ValidationStatus`: valid, warning, invalid or unavailable.
- `ProvenanceRecord`: source identity, source type, origin, creation/receipt timestamps, schema version, validation and optional confidence.
- `PlatformDefinition`: identity, domain, kind, version, model descriptor, components, sensors, optional mass properties, metadata and provenance.
- `TelemetrySample`: platform/subsystem identity, source and receipt timestamps, sequence, origin, schema version, units, coordinate system, state, quality and provenance.

Procedural model descriptors are explicitly supported alongside GLB/GLTF because the current demonstrators are generated in Three.js. Procedural catalog entries are illustrative and must not be represented as physical measurements.

Runtime catalog validation is implemented in `src/data/validation/platformValidation.ts`.

## 4. Module boundaries

```text
src/
├── app/
├── core/
├── domain/
│   ├── platforms/
│   ├── components/
│   ├── sensors/
│   ├── physics/
│   └── scenarios/
├── visualization/
│   ├── geometry/
│   ├── engineering/
│   ├── sensor/
│   ├── dynamics/
│   ├── context/
│   ├── explainability/
│   └── layers/
├── data/
│   ├── schemas/
│   ├── adapters/
│   ├── provenance/
│   ├── validation/
│   └── streaming/
├── simulation/
├── ui/
├── store/
└── tests/
```

External telemetry must pass through an adapter and validation boundary before entering stores or visualization components.

## 5. Platform catalog baseline

The catalog must contain four original demonstrators:
- FX-01 — aircraft
- UAV-02 — aerial uncrewed system
- NV-01 — maritime vessel
- USV-03 — uncrewed surface vessel

Current procedural meshes are conceptual portfolio geometry, not production CAD, validated aerodynamic/hydrodynamic models or representations of real platforms. Component `meshNode` values must match the active Three.js scene graph names.

## 6. Roadmap and acceptance

### Phase 1 — Foundation & Geometry (Must-have)
- Data-driven registry for four demonstrators.
- Semantic component hierarchy and stable mesh-node mapping.
- Layer catalog and centralized layer state.
- Hierarchical selection, isolation, transparency and LOD.
- Component inspector.

**Acceptance:** an evaluator can select a principal component, inspect its identity/category and isolate it with visual response under 100 ms on the defined reference device.

### Phase 2 — Data & Engineering (Must-have)
- Versioned schemas and runtime validation.
- Provenance for every scientific metric.
- Mass properties with explicit reference frame.
- Synchronized timeline.
- Visible measured/simulated/illustrative distinction.

**Acceptance:** 100% of displayed scientific metrics expose provenance in one interaction.

### Phase 3 — Sensor & Scientific Visualization (Should-have)
- Sensor identity and documented FOV.
- Demonstrative geometric occlusion.
- Explain Mode.
- Imported FEA/CFD results with scale, units and method.

### Phase 4 — Simulation & Comparative Lab (Should-have)
- Reproducible scenario playback.
- A/B comparison.
- Persistent/exportable annotations.
- Technical report generated from the active workspace state.

### Phase 5 — Advanced Digital Twin (Could-have)
- WebSocket adapters.
- External simulation-engine adapters.
- WebGPU/compute only when profiling demonstrates need.

## 7. Baseline performance targets

These are targets, not measured results:
- Demonstration platform load: <= 5 s.
- Visual selection latency: <= 100 ms.
- Median frame time: <= 33 ms on a named reference device.
- Timeline synchronization error: < 1 playback frame.
- Main components identified: 100%.
- Scientific metrics with provenance: 100%.
- Invalid data states visibly signaled.
- Model-load failure recovers without a blank screen.

Every performance claim must include device, browser, scene complexity, measurement method and sample window.

## 8. Change control

Every new feature must identify:
1. Its visualization layer.
2. Its domain/data contract.
3. Its provenance and validation behavior.
4. Its acceptance test.
5. Its performance and mobile impact.

No feature is considered complete because it merely renders. Build, automated tests, runtime behavior and mobile interaction must be checked separately.
