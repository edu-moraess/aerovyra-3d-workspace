# AEROVYRA — Phase 03 scope and acceptance

## Delivered in this increment

- Adds a multi-domain radar scope to the engineering dock, with a circular azimuth/range reticle, concentric rings, radial grid, animated sweep, selectable synthetic contacts, and contact register.
- Provides distinct air, maritime, and uncrewed training scenarios with scenario-specific range labels and track lists.
- Responsive desktop/mobile layout and reduced-motion support are included. The scope is explicitly marked as synthetic demonstration data and is not connected to a live radar feed.

- The Explainability visualization layer is available as a foundation capability.
- The 3D viewport can disclose the selected platform's registered identity, model fidelity, model format, coordinate frame, provenance origin, schema version, sensor count, and count of sensors with an explicitly declared FOV.
- Sensor layer copy now distinguishes registered sensor markers from coverage geometry. No cone, range, or detection capability is inferred from a sensor marker alone.
- The existing 10-platform registry and rendering pipeline remain the source of platform metadata.

## Explicit limits

- Catalog geometry remains conceptual or reference-inspired as declared by each platform; this overlay does not upgrade model fidelity.
- Existing sensor entries do not currently provide validated FOV definitions. The overlay therefore reports the declared count and does not fabricate a coverage volume.
- The Physics & Engineering layer remains planned. There is no FEA/CFD importer, solver, or validated scalar-field renderer in this increment.
- No real sensor feed, navigation feed, or operational telemetry adapter is introduced here.

## Next engineering gates

1. Define and validate sensor FOV semantics: boresight axis, angle convention, coordinate frame, units, range meaning, and provenance.
2. Add fixtures for sensors with and without FOV and verify world-space orientation against known test vectors before drawing coverage geometry.
3. Define an import contract for scientific fields (mesh association, scalar/vector values, units, coordinate frame, solver/source metadata, and checksums).
4. Add a deterministic scalar-field renderer with legend, range controls, missing-value handling, and provenance disclosure.
5. Add comparative scenarios and report export only after their underlying data contracts are stable.

## Acceptance for this increment

- Explainability remains opt-in through Visualization Layers.
- Every displayed value comes from the platform registry; unavailable metadata is not synthesized.
- The sensor layer does not claim coverage when FOV metadata is absent.
- The existing catalog identities, including FRIGATE-01, are unchanged.
