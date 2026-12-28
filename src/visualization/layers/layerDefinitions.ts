export type VisualizationLayerId =
  | "geometry"
  | "physics"
  | "sensors"
  | "dynamic-state"
  | "domain-context"
  | "explainability";

export interface VisualizationLayerDefinition {
  id: VisualizationLayerId;
  name: string;
  description: string;
  priority: "must-have" | "should-have";
  defaultEnabled: boolean;
  availability: "available" | "foundation" | "planned";
}

export const VISUALIZATION_LAYERS: readonly VisualizationLayerDefinition[] = [
  {
    id: "geometry",
    name: "Geometry",
    description: "Platform mesh, component hierarchy and structural inspection.",
    priority: "must-have",
    defaultEnabled: true,
    availability: "available",
  },
  {
    id: "physics",
    name: "Physics & Engineering",
    description: "Engineering properties and imported scientific results with provenance.",
    priority: "should-have",
    defaultEnabled: false,
    availability: "planned",
  },
  {
    id: "sensors",
    name: "Sensor Visualization",
    description: "Sensor identity, status and explicitly illustrative coverage volumes.",
    priority: "should-have",
    defaultEnabled: false,
    availability: "foundation",
  },
  {
    id: "dynamic-state",
    name: "Dynamic State",
    description: "Time-indexed pose and demonstrative state history.",
    priority: "must-have",
    defaultEnabled: true,
    availability: "foundation",
  },
  {
    id: "domain-context",
    name: "Domain Context",
    description: "Air, maritime and uncrewed platform environment context.",
    priority: "must-have",
    defaultEnabled: true,
    availability: "available",
  },
  {
    id: "explainability",
    name: "Explainability",
    description: "Semantic callouts, annotations and engineering rationale.",
    priority: "must-have",
    defaultEnabled: false,
    availability: "foundation",
  },
] as const;
