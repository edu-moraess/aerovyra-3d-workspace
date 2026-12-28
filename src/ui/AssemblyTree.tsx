import { ChevronDown, ChevronRight, Layers3, Box, Eye, EyeOff, Focus } from "lucide-react";
import { useState } from "react";
import { useWorkspaceStore, type Platform } from "../store/workspaceStore";

const hierarchy: Record<Platform, { id: string; label: string; kind: string }[]> = {
  aircraft: [
    { id: "fuselage", label: "Fuselage", kind: "PRIMARY STRUCTURE" },
    { id: "port wing", label: "Port wing", kind: "LIFT SURFACE" },
    { id: "starboard wing", label: "Starboard wing", kind: "LIFT SURFACE" },
    { id: "port intake", label: "Port intake", kind: "PROPULSION" },
    { id: "starboard intake", label: "Starboard intake", kind: "PROPULSION" },
  ],
  uav: [
    { id: "UAV central fuselage", label: "Central fuselage", kind: "PRIMARY STRUCTURE" },
    { id: "gimbal optical sensor", label: "EO / IR gimbal", kind: "SENSOR" },
  ],
  vessel: [
    { id: "ship hull", label: "Hull assembly", kind: "PRIMARY STRUCTURE" },
    { id: "main deck", label: "Main deck", kind: "DECK SYSTEM" },
    { id: "VLS_Array", label: "VLS array", kind: "DECK SYSTEM" },
    { id: "Deck_Gun", label: "Deck gun mount", kind: "DECK SYSTEM" },
    { id: "command bridge", label: "Command bridge", kind: "SUPERSTRUCTURE" },
    { id: "sensor mast", label: "Sensor mast", kind: "SENSOR SYSTEM" },
    { id: "aft hangar", label: "Aft hangar", kind: "AVIATION SUPPORT" },
  ],
  usv: [
    { id: "USV hull", label: "Hull assembly", kind: "PRIMARY STRUCTURE" },
    { id: "main deck", label: "Main deck", kind: "DECK SYSTEM" },
    { id: "autonomy module", label: "Autonomy module", kind: "MISSION SYSTEM" },
    { id: "sensor mast", label: "Sensor mast", kind: "SENSOR SYSTEM" },
  ],
};

export default function AssemblyTree() {
  const [expanded, setExpanded] = useState(true);
  const platform = useWorkspaceStore((s) => s.platform);
  const domain = useWorkspaceStore((s) => s.domain);
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const hiddenParts = useWorkspaceStore((s) => s.hiddenParts);
  const soloPart = useWorkspaceStore((s) => s.soloPart);
  const togglePartVisibility = useWorkspaceStore((s) => s.togglePartVisibility);
  const setSoloPart = useWorkspaceStore((s) => s.setSoloPart);
  const setSelectedPart = useWorkspaceStore((s) => s.setSelectedPart);
  return <section className="assembly-tree">
    <button className="assembly-heading" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
      <span><Layers3 size={13} /> ASSEMBLY HIERARCHY</span>{expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
    </button>
    {expanded && <div className="assembly-items">
      <div className="assembly-root"><Box size={12} /><b>{domain === "model" ? "FIGHTER-001" : platform === "aircraft" ? "FX-01" : platform === "uav" ? "UAV-02" : platform === "vessel" ? "NV-01" : "USV-03"}</b><small>ROOT ASSEMBLY</small></div>
      {hierarchy[platform].map((part) => <div key={part.id} className="assembly-part-row">
        <button className={selectedPart === part.id ? "assembly-part selected" : "assembly-part"} onClick={() => setSelectedPart(part.id)}>
          <span className="tree-branch" /><span className="tree-part-copy"><b>{part.label}</b><small>{part.kind}</small></span><i />
        </button>
        <button className="tree-action" aria-label={hiddenParts.includes(part.id) ? `Show ${part.label}` : `Hide ${part.label}`} title={hiddenParts.includes(part.id) ? "Show component" : "Hide component"} onClick={() => togglePartVisibility(part.id)}>
          {hiddenParts.includes(part.id) ? <EyeOff size={12} /> : <Eye size={12} />}
        </button>
        <button className={soloPart === part.id ? "tree-action solo-active" : "tree-action"} aria-label={soloPart === part.id ? "Show all components" : `Solo ${part.label}`} title={soloPart === part.id ? "Show all components" : "Solo component"} onClick={() => setSoloPart(soloPart === part.id ? null : part.id)}>
          <Focus size={12} />
        </button>
      </div>)}
    </div>}
  </section>;
}
