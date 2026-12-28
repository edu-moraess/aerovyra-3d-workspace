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

  const rootLabel =
    domain === "model"
      ? "FIGHTER-001"
      : platform === "aircraft"
        ? "FX-01"
        : platform === "uav"
          ? "UAV-02"
          : platform === "vessel"
            ? "NV-01"
            : "USV-03";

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
