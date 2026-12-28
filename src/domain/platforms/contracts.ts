export type DataOrigin = "measured" | "simulated" | "illustrative";

export type ValidationStatus =
  | "valid"
  | "warning"
  | "invalid"
  | "unavailable";

export type Domain = "air" | "maritime" | "unmanned";
export type PlatformKind = "aircraft" | "uav" | "vessel" | "usv";
export type CoordinateSystem = "NED" | "ENU" | "BODY" | (string & {});

export interface ProvenanceRecord {
  id: string;
  sourceId: string;
  sourceType: string;
  origin: DataOrigin;
  createdAt: string;
  receivedAt: string;
  schemaVersion: string;
  validationStatus: ValidationStatus;
  description?: string;
  confidence?: number;
}

export interface ModelDefinition {
  /**
   * GLB/GLTF assets use an application URL. Procedural models use a stable
   * generator URI such as procedural://fx-01.
   */
  uri: string;
  format: "glb" | "gltf" | "procedural";
  coordinateSystem: CoordinateSystem;
  unit: "m";
}

export type ComponentCategory =
  | "primary_structure"
  | "propulsion"
  | "control"
  | "sensor"
  | "mission_equipment"
  | "other";

export interface ComponentDefinition {
  id: string;
  parentId?: string;
  name: string;
  /** Exact Three.js Object3D.name used by the current model adapter. */
  meshNode: string;
  category: ComponentCategory;
  properties: Record<string, unknown>;
  visibleByDefault: boolean;
}

export type SensorType =
  | "optical"
  | "infrared"
  | "radar"
  | "navigation"
  | "environmental"
  | "comms";

export type SensorStatus = "online" | "degraded" | "offline" | "unknown";

export interface SensorDefinition {
  id: string;
  componentId: string;
  type: SensorType;
  position: [number, number, number];
  orientation: [number, number, number] | [number, number, number, number];
  orientationFormat: "euler" | "quaternion";
  /**
   * Full-angle rectangular field of view. Sensor position/orientation are
   * expressed in the platform model frame; boresightAxis is sensor-local.
   * Euler orientation uses intrinsic XYZ radians; quaternion uses XYZW.
   */
  fov?: {
    horizontalAngleDeg: number;
    verticalAngleDeg: number;
    maxRangeM: number;
    boresightAxis: [number, number, number];
    coordinateFrame: "sensor-local";
  };
  status: SensorStatus;
  provenance: ProvenanceRecord;
}

export interface MassProperties {
  massKg: number;
  centerOfGravityM: [number, number, number];
  inertiaKgM2?: [number, number, number, number, number, number];
  referenceFrame: CoordinateSystem;
  provenance: ProvenanceRecord;
}

export interface ScientificFieldDataset {
  id: string;
  meshId: string;
  association: "vertex" | "cell";
  fieldName: string;
  valueType: "scalar" | "vector3";
  entityCount: number;
  values: number[];
  unit: string;
  coordinateFrame: CoordinateSystem;
  solver: string;
  solverVersion: string;
  sourceFile: string;
  checksumSha256: string;
  /** SHA-256 of ordered mesh positions and indices; required for viewport rendering. */
  meshGeometrySha256?: string;
  schemaVersion: "scientific-field.v1";
  provenance: ProvenanceRecord;
}

export interface PlatformDefinition {
  id: string;
  name: string;
  kind: PlatformKind;
  domain: Domain;
  version: string;
  model: ModelDefinition;
  components: ComponentDefinition[];
  sensors: SensorDefinition[];
  massProperties?: MassProperties;
  metadata: Record<string, unknown>;
  provenance: ProvenanceRecord;
}

export interface TelemetrySample {
  platformId: string;
  subsystemId: string;
  timestamp: number;
  receivedAt: number;
  sequence: number;
  origin: DataOrigin;
  schemaVersion: string;
  units: Record<string, string>;
  coordinateSystem: CoordinateSystem;
  state: {
    position?: [number, number, number];
    attitude?: [number, number, number] | [number, number, number, number];
    velocity?: [number, number, number];
    angularRate?: [number, number, number];
  };
  quality: {
    valid: boolean;
    confidence?: number;
    sourceId: string;
  };
  provenance: ProvenanceRecord;
}
