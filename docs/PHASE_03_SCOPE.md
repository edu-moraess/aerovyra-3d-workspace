# AEROVYRA — Phase 03 scope and acceptance

## Delivered in this increment

- Adds a multi-domain radar scope to the engineering dock, with a circular azimuth/range reticle, concentric rings, radial grid, animated sweep, selectable synthetic contacts, and contact register.
- Provides distinct air, maritime, and uncrewed training scenarios with scenario-specific range labels and track lists.
- Responsive desktop/mobile layout and reduced-motion support are included. The scope is explicitly marked as synthetic demonstration data and is not connected to a live radar feed.

- The Explainability visualization layer is available as a foundation capability.
- The 3D viewport can disclose the selected platform's registered identity, model fidelity, model format, coordinate frame, provenance origin, schema version, sensor count, and count of sensors with an explicitly declared FOV.
- Sensor FOV contract now requires explicit horizontal/vertical full angles in degrees, maximum range in metres, a non-zero sensor-local boresight axis, and explicit `sensor-local` frame semantics.
- The platform validator rejects invalid angles, non-finite or zero boresight vectors, non-positive ranges and unknown coordinate-frame declarations. A 3D label discloses the FOV provenance origin.
- A deterministic 3D frustum volume is rendered only for a sensor carrying that validated FOV definition. It uses the sensor's declared Euler XYZ-radian or XYZW quaternion orientation; sensors without FOV remain markers only.
- The existing 10-platform registry and rendering pipeline remain the source of platform metadata.

## Explicit limits

- Catalog geometry remains conceptual or reference-inspired as declared by each platform; this overlay does not upgrade model fidelity.
- The UAV-02 catalog includes exactly one illustrative FOV fixture (48° × 32°, 40 m) so the frustum can be exercised in the 3D workspace. Its provenance label explicitly marks it illustrative; it is not an OEM sensor specification, calibrated range, or measured coverage. Other sensor entries remain marker-only.
- A versioned `scientific-field.v1` import contract and validator now cover mesh association, vertex/cell cardinality, scalar/vector3 component counts, units, coordinate frame, solver metadata, source file, SHA-256 checksum and provenance.
- The Physics & Engineering layer remains planned. There is not yet a file parser, FEA/CFD importer UI, or scalar-field renderer; a valid metadata contract is not a claim that engineering results have been imported or rendered.
- No real sensor feed, navigation feed, or operational telemetry adapter is introduced here.

## Next engineering gates

1. Add integration fixtures to exercise FOV geometry against real platform transforms and representative GLB/procedural model frames.
2. Add a scientific file parser and import workflow that verifies source checksums and binds fields to the correct mesh.
3. Add a deterministic scalar-field renderer with legend, range controls, missing-value handling, and provenance disclosure.
4. Add comparative scenarios and report export only after their underlying data contracts are stable.

## Acceptance for this increment

- Explainability remains opt-in through Visualization Layers.
- Displayed platform metadata comes from the platform registry; radar contacts are explicitly synthetic, and unavailable platform metadata is not synthesized.
- The sensor layer does not claim coverage when FOV metadata is absent; validated definitions alone are required to generate a frustum.
- Scientific field values are rejected unless schema, units, mesh association, value cardinality, source metadata and provenance validate.
- The existing catalog identities, including FRIGATE-01, are unchanged.
