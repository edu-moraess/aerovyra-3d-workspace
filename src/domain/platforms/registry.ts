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

  {
    id: "GRIPEN-E", name: "Saab JAS 39E Gripen — reference-inspired", kind: "aircraft", domain: "air", version: "0.1.0",
    model: { uri: "procedural://gripen-e", format: "procedural", coordinateSystem: "BODY", unit: "m" },
    components: [component("gripen-fuselage","Fuselage","fuselage","primary_structure"),component("gripen-canopy","Canopy","cockpit canopy","other"),component("gripen-wing-port","Port delta wing","port wing","primary_structure"),component("gripen-wing-starboard","Starboard delta wing","starboard wing","primary_structure"),component("gripen-canard-port","Port canard","port canard","control"),component("gripen-canard-starboard","Starboard canard","starboard canard","control"),component("gripen-fin","Vertical stabilizer","vertical stabilizer","control"),component("gripen-engine","Engine nozzle","engine nozzle","propulsion")],
    sensors: [sensor("gripen-optical-01","gripen-fuselage","optical",[0,0.1,-4.8])],
    metadata: { description: "Original procedural visualization inspired by the public external configuration of the Saab JAS 39E Gripen. Not an OEM CAD model.", fidelity: "reference-inspired", referencePlatform: "Saab JAS 39E Gripen" },
    provenance: catalogProvenance("GRIPEN-E","Illustrative procedural geometry; no OEM CAD or measured engineering data supplied."),
  },
  {
    id: "F-35A", name: "Lockheed Martin F-35A — reference-inspired", kind: "aircraft", domain: "air", version: "0.1.0",
    model: { uri: "procedural://f35a", format: "procedural", coordinateSystem: "BODY", unit: "m" },
    components: [component("f35-fuselage","Fuselage","fuselage","primary_structure"),component("f35-canopy","Cockpit canopy","cockpit canopy","other"),component("f35-wing-port","Port wing","port wing","primary_structure"),component("f35-wing-starboard","Starboard wing","starboard wing","primary_structure"),component("f35-tail-port","Port canted tail","port canted tail","control"),component("f35-tail-starboard","Starboard canted tail","starboard canted tail","control"),component("f35-bay","Internal equipment bay","internal equipment bay","mission_equipment"),component("f35-eo","Electro-optical sensor","electro optical sensor","sensor")],
    sensors: [sensor("f35-eo-01","f35-eo","optical",[0,0.1,-4.8])],
    metadata: { description: "Original procedural visualization inspired by public F-35A external configuration and stealth shaping. Not an OEM CAD model.", fidelity: "reference-inspired", referencePlatform: "Lockheed Martin F-35A" },
    provenance: catalogProvenance("F-35A","Illustrative procedural geometry; no OEM CAD or measured engineering data supplied."),
  },
  {
    id: "MQ-9B", name: "General Atomics MQ-9B — reference-inspired", kind: "uav", domain: "unmanned", version: "0.1.0",
    model: { uri: "procedural://mq9b", format: "procedural", coordinateSystem: "BODY", unit: "m" },
    components: [component("mq9-fuselage","Central fuselage","central fuselage","primary_structure"),component("mq9-wing-port","Port wing","port wing","primary_structure"),component("mq9-wing-starboard","Starboard wing","starboard wing","primary_structure"),component("mq9-port-winglet","Port winglet","port winglet","control"),component("mq9-starboard-winglet","Starboard winglet","starboard winglet","control"),component("mq9-vtail-port","Port V-tail","rear V tail port","control"),component("mq9-vtail-starboard","Starboard V-tail","rear V tail starboard","control"),component("mq9-gimbal","EO/IR gimbal","EO IR gimbal","sensor"),component("mq9-engine","Pusher engine","rear pusher engine","propulsion")],
    sensors: [sensor("mq9-eoir-01","mq9-gimbal","optical",[0,-0.8,-2.3])],
    metadata: { description: "Original procedural visualization inspired by the public MQ-9B MALE UAV configuration. Not an OEM CAD model.", fidelity: "reference-inspired", referencePlatform: "General Atomics MQ-9B" },
    provenance: catalogProvenance("MQ-9B","Illustrative procedural geometry; no OEM CAD or measured engineering data supplied."),
  },
  {
    id: "QUAD-UAV", name: "Quadrotor Reconnaissance UAV — reference-inspired", kind: "uav", domain: "unmanned", version: "0.1.0",
    model: { uri: "procedural://quad-uav", format: "procedural", coordinateSystem: "BODY", unit: "m" },
    components: [component("quad-body","Central avionics fuselage","central avionics fuselage","primary_structure"),component("quad-arm-1","Carbon arm 1","carbon arm 1","primary_structure"),component("quad-arm-2","Carbon arm 2","carbon arm 2","primary_structure"),component("quad-arm-3","Carbon arm 3","carbon arm 3","primary_structure"),component("quad-arm-4","Carbon arm 4","carbon arm 4","primary_structure"),component("quad-gimbal","EO/IR gimbal","EO IR gimbal","sensor"),component("quad-battery","Battery module","battery module","mission_equipment")],
    sensors: [sensor("quad-eoir-01","quad-gimbal","optical",[0,-0.45,-0.55])],
    metadata: { description: "Original procedural quadrotor visualization with four motor/rotor assemblies. Not a specific manufacturer's product.", fidelity: "reference-inspired" },
    provenance: catalogProvenance("QUAD-UAV","Illustrative procedural geometry; not tied to a specific OEM model."),
  },
  {
    id: "FRIGATE-01", name: "Multi-role Frigate — reference-inspired", kind: "vessel", domain: "maritime", version: "0.1.0",
    model: { uri: "procedural://frigate", format: "procedural", coordinateSystem: "BODY", unit: "m" },
    components: [component("frigate-hull","Hull","ship hull","primary_structure"),component("frigate-deck","Main deck","main deck","primary_structure"),component("frigate-bridge","Bridge superstructure","bridge superstructure","other"),component("frigate-glazing","Bridge glazing","bridge glazing","other"),component("frigate-mast","Integrated sensor mast","integrated sensor mast","sensor"),component("frigate-radar","Radar panel","radar panel","sensor","frigate-mast"),component("frigate-flightdeck","Aft flight deck","aft flight deck","primary_structure"),component("frigate-hangar","Helicopter hangar","helicopter hangar","mission_equipment")],
    sensors: [sensor("frigate-radar-01","frigate-radar","radar",[0,3.78,-2.25])],
    metadata: { description: "Original procedural surface-combatant visualization inspired by common multi-role frigate arrangements. Not a specific class or ship.", fidelity: "reference-inspired" },
    provenance: catalogProvenance("FRIGATE-01","Illustrative procedural geometry; no class-specific engineering data supplied."),
  },
  {
    id: "OPV-01", name: "Offshore Patrol Vessel — reference-inspired", kind: "vessel", domain: "maritime", version: "0.1.0",
    model: { uri: "procedural://patrol-vessel", format: "procedural", coordinateSystem: "BODY", unit: "m" },
    components: [component("opv-hull","Hull","ship hull","primary_structure"),component("opv-deck","Main deck","main deck","primary_structure"),component("opv-bridge","Bridge superstructure","bridge superstructure","other"),component("opv-glazing","Bridge glazing","bridge glazing","other"),component("opv-mast","Integrated sensor mast","integrated sensor mast","sensor"),component("opv-mission","Aft mission deck","aft mission deck","mission_equipment"),component("opv-container","Mission container","mission container","mission_equipment"),component("opv-gun","Deck gun mount","deck gun mount","mission_equipment")],
    sensors: [sensor("opv-navigation-01","opv-mast","navigation",[0,2.55,-2.25])],
    metadata: { description: "Original procedural offshore patrol vessel visualization based on common OPV proportions and layout. Not a specific class or ship.", fidelity: "reference-inspired" },
    provenance: catalogProvenance("OPV-01","Illustrative procedural geometry; no class-specific engineering data supplied."),
  },

] as const;

export function getPlatformById(id: string): PlatformDefinition | undefined {
  return PLATFORM_REGISTRY.find((platform) => platform.id === id);
}
