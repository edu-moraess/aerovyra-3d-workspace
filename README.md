# AEROVYRA — Defense & Maritime Simulation Lab

A multidomain engineering visualization workspace for original aircraft, aerial uncrewed, maritime vessel and uncrewed surface demonstrators.

## Architecture authority

The official product and software architecture is documented in [Architecture Baseline 1.0](docs/ARCHITECTURE_BASELINE_1.0.md).

## Current foundation

- React 18, TypeScript strict, Vite 6.
- Three.js, React Three Fiber and Drei.
- Zustand workspace and layer state.
- Four conceptual procedural demonstrators: FX-01, UAV-02, NV-01 and USV-03.
- Camera presets, perspective/orthographic projection, orbit controls, grid and wireframe.
- Canonical platform/provenance contracts and runtime catalog validation.
- Central visualization-layer catalog and state.

## Data integrity

All current platform catalog and telemetry demonstrations are illustrative. No physical telemetry, validated FEA/CFD, real sensor feeds or operational systems are connected. The procedural models are conceptual portfolio geometry, not production CAD or validated physical models.

## Development

Node.js 22+.

```bash
npm install
npm run build
npm test
npm run dev
```

## Deployment

The production frontend is hosted on Render:
https://aerovyra-3d-workspace.onrender.com/

GitHub Actions are not part of the deployment workflow.

## Controls

Orbit, zoom and pan are provided by React Three Fiber/Drei OrbitControls. The camera preset controls provide ISO, top, front, rear, left, right and bottom views. Component selection and mobile navigation are part of the current interface baseline.

## Current limitations

The platform geometry remains procedural and conceptual. LOD tiers, robust isolation/transparency, a fully integrated layer manager, synchronized timeline, imported scientific results and live data adapters are not yet accepted as complete. See the architecture baseline for phase gates.
