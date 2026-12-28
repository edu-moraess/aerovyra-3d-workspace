import type { ReactNode } from "react";
import { Box, Eye, EyeOff, Focus } from "lucide-react";
import type { ComponentDefinition } from "../domain/platforms/contracts";
import { getWorkspacePlatformDefinition } from "../domain/platforms/workspaceAdapter";
import { useWorkspaceStore } from "../store/workspaceStore";

const CATEGORY_LABELS: Record<ComponentDefinition["category"], string> = {
  primary_structure: "PRIMARY STRUCTURE",
  propulsion: "PROPULSION",
  control: "CONTROL SURFACE",
  sensor: "SENSOR",
  mission_equipment: "MISSION EQUIPMENT",
  other: "OTHER",
};

export default function AssemblyTree() {
  const platform = useWorkspaceStore((state) => state.platform);
  const selectedPart = useWorkspaceStore((state) => state.selectedPart);
  const hiddenParts = useWorkspaceStore((state) => state.hiddenParts);
  const soloPart = useWorkspaceStore((state) => state.soloPart);
  const togglePartVisibility = useWorkspaceStore((state) => state.togglePartVisibility);
  const setSoloPart = useWorkspaceStore((state) => state.setSoloPart);
  const setSelectedPart = useWorkspaceStore((state) => state.setSelectedPart);

  const definition = getWorkspacePlatformDefinition(platform);
  const components = definition?.components ?? [];
  const componentIds = new Set(components.map((component) => component.id));
  const childrenByParent = new Map<string, ComponentDefinition[]>();

  components.forEach((component) => {
    const parentId = component.parentId && componentIds.has(component.parentId)
      ? component.parentId
      : "";
    const siblings = childrenByParent.get(parentId) ?? [];
    siblings.push(component);
    childrenByParent.set(parentId, siblings);
  });

  const renderComponents = (parentId: string, depth: number, ancestry: Set<string>): ReactNode =>
    (childrenByParent.get(parentId) ?? []).map((component) => {
      const isHidden = hiddenParts.includes(component.meshNode);
      const isSelected = selectedPart === component.meshNode;
      const isSolo = soloPart === component.meshNode;
      const nextAncestry = new Set(ancestry);
      nextAncestry.add(component.id);
      const canExpand = !ancestry.has(component.id) &&
        (childrenByParent.get(component.id)?.length ?? 0) > 0;

      return (
        <div key={component.id}>
          <div
            className={`tree-node ${isSelected ? "selected" : ""}`}
            style={{ paddingLeft: 12 + depth * 12 }}
          >
            <button
              type="button"
              className="tree-node-label"
              style={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 1,
                padding: 0,
                border: 0,
                color: "inherit",
                background: "transparent",
                textAlign: "left",
                cursor: "pointer",
              }}
              aria-pressed={isSelected}
              onClick={() => setSelectedPart(component.meshNode)}
            >
              <span style={{ fontSize: 11 }}>{component.name}</span>
              <span
                style={{
                  fontSize: 8,
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.04em",
                }}
              >
                {CATEGORY_LABELS[component.category]}
              </span>
            </button>

            <button
              type="button"
              className="visibility"
              title={isHidden ? "Show component" : "Hide component"}
              aria-label={isHidden ? `Show ${component.name}` : `Hide ${component.name}`}
              aria-pressed={isHidden}
              onClick={() => togglePartVisibility(component.meshNode)}
            >
              {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>

            <button
              type="button"
              className="visibility"
              title={isSolo ? "Show all" : "Solo component"}
              aria-label={isSolo ? `Show all components (currently isolating ${component.name})` : `Isolate ${component.name}`}
              aria-pressed={isSolo}
              style={{ color: isSolo ? "var(--accent-cyan)" : undefined }}
              onClick={() => setSoloPart(isSolo ? null : component.meshNode)}
            >
              <Focus size={12} />
            </button>
          </div>
          {canExpand && renderComponents(component.id, depth + 1, nextAncestry)}
        </div>
      );
    });

  if (!definition) {
    return <div className="empty-inspector">No platform definition is registered.</div>;
  }

  return (
    <div>
      <button
        type="button"
        className={`tree-node ${selectedPart === null ? "selected" : ""}`}
        style={{
          width: "100%",
          marginBottom: 4,
          fontWeight: 500,
          border: 0,
          color: "inherit",
          textAlign: "left",
          cursor: "pointer",
        }}
        aria-pressed={selectedPart === null}
        onClick={() => setSelectedPart(null)}
      >
        <Box size={12} style={{ opacity: 0.7 }} />
        <span style={{ flex: 1 }}>{definition.id}</span>
        <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
          ROOT
        </span>
      </button>

      {components.length > 0
        ? renderComponents("", 0, new Set<string>())
        : <div className="empty-inspector">No components are registered for this platform.</div>}
    </div>
  );
}
