import { useState } from "react";
import { Layers3, ChevronDown, Check, Lock, RotateCcw } from "lucide-react";
import { LAYER_CATALOG } from "../../store/layerStore";
import { useLayerStore } from "../../store/layerStore";
import type { VisualizationLayerId } from "../../visualization/layers/layerDefinitions";

export default function LayerManager() {
  const [expanded, setExpanded] = useState(false);
  const enabled = useLayerStore((state) => state.enabled);
  const toggle = useLayerStore((state) => state.toggle);
  const reset = useLayerStore((state) => state.reset);

  return (
    <section className="layer-manager" aria-label="Visualization layer manager">
      <button
        className="layer-manager-trigger"
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        <Layers3 size={14} />
        <span>VISUALIZATION LAYERS</span>
        <ChevronDown className={expanded ? "expanded" : ""} size={13} />
      </button>
      {expanded && (
        <div className="layer-manager-list">
          <div className="layer-manager-actions">
            <span>SCENE COMPOSITION</span>
            <button type="button" onClick={reset} title="Restore default layer visibility"><RotateCcw size={10} /> RESET</button>
          </div>
          {LAYER_CATALOG.map((layer) => {
            const locked = layer.availability === "planned";
            const active = enabled[layer.id as VisualizationLayerId];
            return (
              <button
                className={`layer-row ${active ? "active" : ""} ${locked ? "locked" : ""}`}
                type="button"
                key={layer.id}
                disabled={locked}
                aria-pressed={active}
                title={locked ? "Planned for a later implementation phase" : layer.description}
                onClick={() => toggle(layer.id)}
              >
                <span className="layer-check">{active ? <Check size={11} /> : locked ? <Lock size={10} /> : null}</span>
                <span className="layer-copy">
                  <b>{layer.name}</b>
                  <small>{layer.availability === "planned" ? "PLANNED" : layer.availability === "foundation" ? "FOUNDATION" : "AVAILABLE"}</small>
                </span>
                <i className={active ? "enabled" : ""} />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
