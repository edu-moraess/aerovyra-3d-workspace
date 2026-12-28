import { useEffect } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";

let telemetrySequence = 0;
const TELEMETRY_UNITS = { altitude: "m", speed: "kt", heading: "deg", pitch: "deg", roll: "deg", heave: "m", trim: "deg" };

/**
 * EngineeringWorkbench — simulation loop only.
 * UI for telemetry, camera presets and overlays has been moved into the
 * professional application shell (App.tsx). This component keeps the
 * synthetic telemetry generator running when simulation is active.
 */
export default function EngineeringWorkbench() {
  const simulation = useWorkspaceStore((s) => s.simulation);
  const simulationState = useWorkspaceStore((s) => s.simulationState);
  const updateTelemetry = useWorkspaceStore((s) => s.updateTelemetry);
  const platform = useWorkspaceStore((s) => s.platform);

  useEffect(() => {
    if (!simulation || simulationState.paused) return;

    const isMaritime = ["vessel", "usv", "frigate", "patrol-vessel"].includes(platform);
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      telemetrySequence += 1;
      const timestamp = Date.now();
      const provenance = {
        id: `prov-sim-${platform}-${telemetrySequence}`,
        sourceId: `aerovyra-simulation-${platform}`,
        sourceType: "local-synthetic-simulation",
        origin: "simulated" as const,
        createdAt: new Date(timestamp).toISOString(),
        receivedAt: new Date(timestamp).toISOString(),
        schemaVersion: "telemetry.v1",
        validationStatus: "valid" as const,
        description: "Locally generated demonstration values; not measured telemetry or an operational feed.",
      };
      const t = frame * simulationState.timeScale;

      if (isMaritime) {
        updateTelemetry({
          time: timestamp,
          receivedAt: timestamp,
          sequence: telemetrySequence,
          origin: "simulated",
          schemaVersion: "telemetry.v1",
          units: TELEMETRY_UNITS,
          provenance,
          altitude: 0,
          speed: 18 + Math.sin(t * 0.07) * 3.5,
          heading: (simulationState.heading + 0.15 * simulationState.timeScale) % 360,
          pitch: 0,
          roll: 0,
          heave: 0.12 + Math.sin(t * 0.11) * 0.22,
          trim: 0.8 + Math.sin(t * 0.05) * 0.6,
        });
      } else {
        updateTelemetry({
          time: timestamp,
          receivedAt: timestamp,
          sequence: telemetrySequence,
          origin: "simulated",
          schemaVersion: "telemetry.v1",
          units: TELEMETRY_UNITS,
          provenance,
          altitude: 8200 + Math.sin(t * 0.04) * 280,
          speed: 580 + Math.sin(t * 0.06) * 45,
          heading: (simulationState.heading + 0.08 * simulationState.timeScale) % 360,
          pitch: 1.8 + Math.sin(t * 0.09) * 1.4,
          roll: -0.8 + Math.sin(t * 0.07) * 2.1,
          heave: 0,
          trim: 0,
        });
      }
    }, 200);

    return () => window.clearInterval(id);
  }, [
    simulation,
    simulationState.paused,
    simulationState.timeScale,
    platform,
    updateTelemetry,
    simulationState.heading,
  ]);

  return null;
}
