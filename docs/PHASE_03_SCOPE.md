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
- The `scientific-field.v1` importer accepts an AEROVYRA JSON envelope (32 MiB limit), validates schema, mesh association, vertex/cell cardinality, scalar/vector3 component counts, units, coordinate frame, solver metadata, source filename, SHA-256 of the canonical values payload and provenance.
- The FIELDS dock imports a field into the current browser session, verifies the payload checksum, displays provenance/solver metadata and provides manual display min/max controls with an auto-range reset. The Physics & Engineering visualization layer is now a foundation capability, opt-in through Visualization Layers.
- Vertex-associated scalar fields render only when the mesh-node name is unique, the position-attribute count matches, and the declared SHA-256 geometry fingerprint matches the ordered XYZ positions plus index topology. Vertex-count-only matches are rejected to prevent applying values to reordered or topologically different geometry. Vector3 fields are visualized by magnitude. The overlay has a provenance callout, a min/max color-bar legend and a blue-to-red relative color ramp. Display-range clipping is supported; non-finite values are rejected at import rather than silently interpolated.
- Cell-associated datasets are validated and retained for inspection, but are not rendered. There is no VTK/VTU/CGNS/Ensight parser, no solver integration, and no automatic mesh remapping. A successful checksum establishes payload integrity only, not engineering validity.
- No real sensor feed, navigation feed, or operational telemetry adapter is introduced here.

## Next engineering gates

1. Add integration fixtures to exercise FOV geometry against real platform transforms and representative GLB/procedural model frames.
2. Add VTK/VTU and CGNS adapters with explicit support boundaries, source checksums and topology-aware binding.
3. Add cell-associated rendering with explicit cell connectivity, missing-value policies and optional percentile clipping.
4. Add comparative scenarios and report export only after their underlying data contracts are stable.

## Acceptance for this increment

- Explainability remains opt-in through Visualization Layers.
- Displayed platform metadata comes from the platform registry; radar contacts are explicitly synthetic, and unavailable platform metadata is not synthesized.
- The sensor layer does not claim coverage when FOV metadata is absent; validated definitions alone are required to generate a frustum.
- Scientific field values are rejected unless schema, units, mesh association, value cardinality, source metadata and provenance validate; imported payload checksum is verified before it enters session state.
- Vertex fields render only on unique mesh-node, vertex-count and exact geometry-fingerprint matches. Cell-associated fields remain metadata-only.
- The existing catalog identities, including FRIGATE-01, are unchanged.
