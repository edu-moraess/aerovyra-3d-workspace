import { Box, Eye, EyeOff, Focus } from "lucide-react";
import { useWorkspaceStore, type Platform } from "../store/workspaceStore";

const hierarchy: Record<Platform, { id: string; label: string; kind: string }[]> = {
  aircraft: [
    { id: "fuselage", label: "Fuselage", kind: "PRIMARY STRUCTURE" },
    { id: "port wing", label: "Port Wing", kind: "LIFT SURFACE" },
    { id: "starboard wing", label: "Starboard Wing", kind: "LIFT SURFACE" },
    { id: "pilot seat", label: "Pilot Seat", kind: "COCKPIT" },
    { id: "port intake", label: "Port Intake", kind: "PROPULSION" },
    { id: "starboard intake", label: "Starboard Intake", kind: "PROPULSION" },
    { id: "port pylon", label: "Port Pylon", kind: "EXTERNAL STORE" },
    { id: "starboard pylon", label: "Starboard Pylon", kind: "EXTERNAL STORE" },
    { id: "port external store", label: "Port External Store", kind: "MISSION EQUIPMENT" },
    { id: "starboard external store", label: "Starboard External Store", kind: "MISSION EQUIPMENT" },
  ],
  uav: [
    { id: "UAV central fuselage", label: "Central Fuselage", kind: "PRIMARY STRUCTURE" },
    { id: "gimbal optical sensor", label: "EO / IR Gimbal", kind: "SENSOR" },
  ],
  vessel: [
    { id: "ship hull", label: "Hull Assembly", kind: "PRIMARY STRUCTURE" },
    { id: "main deck", label: "Main Deck", kind: "DECK SYSTEM" },
    { id: "bow deck", label: "Bow Deck", kind: "DECK SYSTEM" },
    { id: "VLS_Array", label: "VLS Array", kind: "MISSION EQUIPMENT" },
    { id: "Deck_Gun", label: "Deck Gun", kind: "MISSION EQUIPMENT" },
    { id: "command bridge", label: "Command Bridge", kind: "SUPERSTRUCTURE" },
    { id: "bridge glazing", label: "Bridge Glazing", kind: "SUPERSTRUCTURE" },
    { id: "aft hangar", label: "Aft Hangar", kind: "AVIATION SUPPORT" },
    { id: "sensor mast", label: "Sensor Mast", kind: "SENSOR SYSTEM" },
  ],
  usv: [
    { id: "USV hull", label: "Hull Assembly", kind: "PRIMARY STRUCTURE" },
    { id: "main deck", label: "Main Deck", kind: "DECK SYSTEM" },
    { id: "bow deck", label: "Bow Deck", kind: "DECK SYSTEM" },
    { id: "autonomy module", label: "Autonomy Module", kind: "MISSION SYSTEM" },
    { id: "sensor mast", label: "Sensor Mast", kind: "SENSOR SYSTEM" },
  ],

  "gripen-e": [
    { id: "fuselage", label: "Fuselage", kind: "PRIMARY STRUCTURE" }, { id: "cockpit canopy", label: "Cockpit Canopy", kind: "COCKPIT" },
    { id: "port wing", label: "Port Delta Wing", kind: "LIFT SURFACE" }, { id: "starboard wing", label: "Starboard Delta Wing", kind: "LIFT SURFACE" },
    { id: "port canard", label: "Port Canard", kind: "CONTROL SURFACE" }, { id: "starboard canard", label: "Starboard Canard", kind: "CONTROL SURFACE" },
    { id: "vertical stabilizer", label: "Vertical Stabilizer", kind: "CONTROL SURFACE" }, { id: "engine nozzle", label: "Engine Nozzle", kind: "PROPULSION" },
  ],
  f35a: [
    { id: "fuselage", label: "Fuselage", kind: "PRIMARY STRUCTURE" }, { id: "cockpit canopy", label: "Cockpit Canopy", kind: "COCKPIT" },
    { id: "port wing", label: "Port Wing", kind: "LIFT SURFACE" }, { id: "starboard wing", label: "Starboard Wing", kind: "LIFT SURFACE" },
    { id: "port canted tail", label: "Port Canted Tail", kind: "CONTROL SURFACE" }, { id: "starboard canted tail", label: "Starboard Canted Tail", kind: "CONTROL SURFACE" },
    { id: "internal equipment bay", label: "Internal Equipment Bay", kind: "MISSION SYSTEM" }, { id: "electro optical sensor", label: "Electro-Optical Sensor", kind: "SENSOR" },
  ],
  mq9b: [
    { id: "central fuselage", label: "Central Fuselage", kind: "PRIMARY STRUCTURE" }, { id: "port wing", label: "Port Wing", kind: "LIFT SURFACE" }, { id: "starboard wing", label: "Starboard Wing", kind: "LIFT SURFACE" },
    { id: "port winglet", label: "Port Winglet", kind: "CONTROL SURFACE" }, { id: "starboard winglet", label: "Starboard Winglet", kind: "CONTROL SURFACE" },
    { id: "rear V tail port", label: "Port V-Tail", kind: "CONTROL SURFACE" }, { id: "rear V tail starboard", label: "Starboard V-Tail", kind: "CONTROL SURFACE" },
    { id: "EO IR gimbal", label: "EO/IR Gimbal", kind: "SENSOR" }, { id: "rear pusher engine", label: "Pusher Engine", kind: "PROPULSION" },
  ],
  "quad-uav": [
    { id: "central avionics fuselage", label: "Central Avionics Body", kind: "PRIMARY STRUCTURE" },
    { id: "carbon arm 1", label: "Carbon Arm 01", kind: "STRUCTURE" }, { id: "carbon arm 2", label: "Carbon Arm 02", kind: "STRUCTURE" },
    { id: "carbon arm 3", label: "Carbon Arm 03", kind: "STRUCTURE" }, { id: "carbon arm 4", label: "Carbon Arm 04", kind: "STRUCTURE" },
    { id: "EO IR gimbal", label: "EO/IR Gimbal", kind: "SENSOR" }, { id: "battery module", label: "Battery Module", kind: "POWER" },
  ],
  frigate: [
    { id: "ship hull", label: "Hull", kind: "PRIMARY STRUCTURE" }, { id: "main deck", label: "Main Deck", kind: "DECK SYSTEM" },
    { id: "foredeck", label: "Foredeck", kind: "DECK SYSTEM" }, { id: "bridge superstructure", label: "Bridge Superstructure", kind: "SUPERSTRUCTURE" },
    { id: "integrated sensor mast", label: "Integrated Sensor Mast", kind: "SENSOR SYSTEM" }, { id: "radar panel", label: "Radar Panel", kind: "SENSOR SYSTEM" },
    { id: "aft flight deck", label: "Aft Flight Deck", kind: "AVIATION SUPPORT" }, { id: "helicopter hangar", label: "Helicopter Hangar", kind: "AVIATION SUPPORT" },
  ],
  "patrol-vessel": [
    { id: "ship hull", label: "Hull", kind: "PRIMARY STRUCTURE" }, { id: "main deck", label: "Main Deck", kind: "DECK SYSTEM" },
    { id: "foredeck", label: "Foredeck", kind: "DECK SYSTEM" }, { id: "bridge superstructure", label: "Bridge Superstructure", kind: "SUPERSTRUCTURE" },
    { id: "integrated sensor mast", label: "Integrated Sensor Mast", kind: "SENSOR SYSTEM" }, { id: "aft mission deck", label: "Aft Mission Deck", kind: "MISSION AREA" },
    { id: "mission container", label: "Mission Container", kind: "MISSION SYSTEM" }, { id: "deck gun mount", label: "Deck Gun Mount", kind: "MISSION EQUIPMENT" },
  ],
};

export default function AssemblyTree() {
  const platform = useWorkspaceStore((s) => s.platform);
  const domain = useWorkspaceStore((s) => s.domain);
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const hiddenParts = useWorkspaceStore((s) => s.hiddenParts);
  const soloPart = useWorkspaceStore((s) => s.soloPart);
  const togglePartVisibility = useWorkspaceStore((s) => s.togglePartVisibility);
  const setSoloPart = useWorkspaceStore((s) => s.setSoloPart);
  const setSelectedPart = useWorkspaceStore((s) => s.setSelectedPart);

  const rootLabel = domain === "model" ? "FIGHTER-001" : ({
    aircraft: "FX-01", uav: "UAV-02", vessel: "NV-01", usv: "USV-03",
    "gripen-e": "GRIPEN-E", f35a: "F-35A", mq9b: "MQ-9B", "quad-uav": "QUAD-UAV",
    frigate: "FRIGATE-01", "patrol-vessel": "OPV-01",
  } as Record<Platform, string>)[platform];

  return (
    <div>
      <div
        className={`tree-node ${selectedPart === null ? "selected" : ""}`}
        style={{ marginBottom: 4, fontWeight: 500 }}
        onClick={() => setSelectedPart(null)}
      >
        <Box size={12} style={{ opacity: 0.7 }} />
        <span style={{ flex: 1 }}>{rootLabel}</span>
        <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
          ROOT
        </span>
      </div>

      {hierarchy[platform].map((part) => {
        const isHidden = hiddenParts.includes(part.id);
        const isSelected = selectedPart === part.id;
        const isSolo = soloPart === part.id;

        return (
          <div
            key={part.id}
            className={`tree-node ${isSelected ? "selected" : ""}`}
            style={{ paddingLeft: 18 }}
          >
            <span
              style={{ flex: 1, display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}
              onClick={() => setSelectedPart(part.id)}
            >
              <span style={{ fontSize: 11 }}>{part.label}</span>
              <span
                style={{
                  fontSize: 8,
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.04em",
                }}
              >
                {part.kind}
              </span>
            </span>

            <button
              className="visibility"
              title={isHidden ? "Show component" : "Hide component"}
              onClick={(e) => {
                e.stopPropagation();
                togglePartVisibility(part.id);
              }}
            >
              {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>

            <button
              className="visibility"
              title={isSolo ? "Show all" : "Solo component"}
              style={{ color: isSolo ? "var(--accent-cyan)" : undefined }}
              onClick={(e) => {
                e.stopPropagation();
                setSoloPart(isSolo ? null : part.id);
              }}
            >
              <Focus size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
