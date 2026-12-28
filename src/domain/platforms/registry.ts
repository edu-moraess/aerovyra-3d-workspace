import type {
  PlatformDefinition,
  ProvenanceRecord,
} from "./contracts";

const catalogProvenance = (id: string, description: string): ProvenanceRecord => ({
  id: `prov-${id}`,
  sourceId: "aerovyra-platform-catalog",
  sourceType: "static-catalog",
  origin: "illustrative",
  createdAt: "2026-12-28T13:07:00-03:00",
  receivedAt: "2026-12-28T13:07:00-03:00",
  schemaVersion: "platform.v1",
  validationStatus: "valid",
  description,
});

const component = (
  id: string,
  name: string,
  meshNode: string,
  category: PlatformDefinition["components"][number]["category"],
  parentId?: string,
): PlatformDefinition["components"][number] => ({
  id,
  name,
  meshNode,
  category,
  ...(parentId ? { parentId } : {}),
  properties: {},
  visibleByDefault: true,
});

const sensor = (
  id: string,
  componentId: string,
  type: PlatformDefinition["sensors"][number]["type"],
  position: [number, number, number],
): PlatformDefinition["sensors"][number] => ({
  id,
  componentId,
  type,
  position,
  orientation: [0, 0, 0],
  orientationFormat: "euler",
  status: "unknown",
  provenance: {
    ...catalogProvenance(id, "Sensor placeholder; no physical sensor feed is connected."),
    id: `prov-${id}`,
  },
});

export const PLATFORM_REGISTRY: readonly PlatformDefinition[] = [
  {
    id: "FX-01",
    name: "Multirole Aircraft Demonstrator",
    kind: "aircraft",
    domain: "air",
    version: "0.1.0",
    model: {
      uri: "procedural://fx-01",
      format: "procedural",
      coordinateSystem: "BODY",
      unit: "m",
    },
    components: [
      component("fx-fuselage", "Fuselage", "fuselage", "primary_structure"),
      component("fx-left-wing", "Port wing", "port wing", "primary_structure"),
      component("fx-right-wing", "Starboard wing", "starboard wing", "primary_structure"),
      component("fx-canopy", "Canopy", "cockpit canopy", "other"),
      component("fx-left-intake", "Port intake", "air intake port", "propulsion"),
      component("fx-right-intake", "Starboard intake", "air intake starboard", "propulsion"),
      component("fx-exhaust", "Engine exhaust", "engine nozzle", "propulsion"),
      component("fx-left-fin", "Port vertical stabilizer", "port vertical stabilizer", "control"),
      component("fx-right-fin", "Starboard vertical stabilizer", "starboard vertical stabilizer", "control"),
      component("fx-nose-sensor", "Nose sensor placeholder", "nose-sensor", "sensor"),
    ],
    sensors: [sensor("fx-optical-01", "fx-nose-sensor", "optical", [0, -0.08, -5.12])],
    metadata: {
      description: "Original procedural aircraft demonstrator for visualization and engineering UI validation.",
      fidelity: "conceptual",
    },
    provenance: catalogProvenance("FX-01", "Original illustrative platform catalog entry."),
  },
  {
    id: "UAV-02",
    name: "Aerial Uncrewed Demonstrator",
    kind: "uav",
    domain: "unmanned",
    version: "0.1.0",
    model: {
      uri: "procedural://uav-02",
      format: "procedural",
      coordinateSystem: "BODY",
      unit: "m",
    },
    components: [
      component("uav-body", "Central fuselage", "UAV central fuselage", "primary_structure"),
      component("uav-arm-0", "Arm 01", "carbon arm 0", "primary_structure"),
      component("uav-arm-1", "Arm 02", "carbon arm 1", "primary_structure"),
      component("uav-arm-2", "Arm 03", "carbon arm 2", "primary_structure"),
      component("uav-arm-3", "Arm 04", "carbon arm 3", "primary_structure"),
      component("uav-optical", "Optical gimbal placeholder", "gimbal optical sensor", "sensor"),
    ],
    sensors: [sensor("uav-optical-01", "uav-optical", "optical", [0, -0.4, -0.35])],
    metadata: {
      description: "Original illustrative aerial uncrewed demonstrator.",
      fidelity: "conceptual",
    },
    provenance: catalogProvenance("UAV-02", "Original illustrative platform catalog entry."),
  },
  {
    id: "NV-01",
    name: "Maritime Surface Vessel Demonstrator",
    kind: "vessel",
    domain: "maritime",
    version: "0.1.0",
    model: {
      uri: "procedural://nv-01",
      format: "procedural",
      coordinateSystem: "BODY",
      unit: "m",
    },
    components: [
      component("nv-hull", "Hull", "ship hull", "primary_structure"),
      component("nv-deck", "Main deck", "main-deck", "primary_structure"),
      component("nv-forward-deck", "Forward deck", "forward-deck", "primary_structure"),
      component("nv-bridge", "Bridge superstructure", "command bridge", "other"),
      component("nv-glazing", "Bridge glazing", "bridge glazing", "other"),
      component("nv-flight-deck", "Aft flight deck", "aft hangar", "primary_structure"),
      component("nv-hangar", "Hangar", "hangar", "mission_equipment"),
      component("nv-mast", "Sensor mast", "integrated sensor mast", "sensor"),
      component("nv-radar", "Radar array placeholder", "sensor array", "sensor", "nv-mast"),
    ],
    sensors: [sensor("nv-surface-sensor-01", "nv-radar", "navigation", [0, 4.3, -2.5])],
    metadata: {
      description: "Original illustrative maritime vessel demonstrator.",
      fidelity: "conceptual",
    },
    provenance: catalogProvenance("NV-01", "Original illustrative platform catalog entry."),
  },
  {
    id: "USV-03",
    name: "Uncrewed Surface Vessel Demonstrator",
    kind: "usv",
    domain: "unmanned",
    version: "0.1.0",
    model: {
      uri: "procedural://usv-03",
      format: "procedural",
      coordinateSystem: "BODY",
      unit: "m",
    },
    components: [
      component("usv-hull", "USV hull", "USV hull", "primary_structure"),
      component("usv-deck", "Deck", "main deck", "primary_structure"),
      component("usv-autonomy", "Autonomy module", "autonomy module", "mission_equipment"),
      component("usv-mast", "Sensor mast", "sensor mast", "sensor"),
      component("usv-radar", "Sensor panel placeholder", "radar panel", "sensor", "usv-mast"),
    ],
    sensors: [sensor("usv-navigation-01", "usv-radar", "navigation", [0, 2.5, -1])],
    metadata: {
      description: "Original illustrative uncrewed surface vessel demonstrator.",
      fidelity: "conceptual",
    },
    provenance: catalogProvenance("USV-03", "Original illustrative platform catalog entry."),
  },
] as const;

export function getPlatformById(id: string): PlatformDefinition | undefined {
  return PLATFORM_REGISTRY.find((platform) => platform.id === id);
}
