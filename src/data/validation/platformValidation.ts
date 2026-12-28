import type { MassProperties, PlatformDefinition, ProvenanceRecord, ScientificFieldDataset, SensorDefinition } from "../../domain/platforms/contracts";
import { isSupportedSchemaVersion } from "../schemas/schemaVersions";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isIsoDate = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
  !Number.isNaN(Date.parse(value));

export function validateProvenance(value: unknown): value is ProvenanceRecord {
  if (!isRecord(value)) return false;
  const origins = ["measured", "simulated", "illustrative"];
  const statuses = ["valid", "warning", "invalid", "unavailable"];
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.sourceId) &&
    isNonEmptyString(value.sourceType) &&
    origins.includes(String(value.origin)) &&
    isIsoDate(value.createdAt) &&
    isIsoDate(value.receivedAt) &&
    isNonEmptyString(value.schemaVersion) &&
    statuses.includes(String(value.validationStatus)) &&
    (value.confidence === undefined ||
      (typeof value.confidence === "number" &&
        Number.isFinite(value.confidence) &&
        value.confidence >= 0 &&
        value.confidence <= 1))
  );
}

export function validateSensorFov(value: unknown): value is NonNullable<SensorDefinition["fov"]> {
  if (!isRecord(value)) return false;

  // The FOV contract is strict: reject undeclared properties.
  const allowedKeys = new Set([
    "horizontalAngleDeg",
    "verticalAngleDeg",
    "maxRangeM",
    "boresightAxis",
    "coordinateFrame",
  ]);
  if (Object.keys(value).some((key) => !allowedKeys.has(key))) return false;

  const axis = value.boresightAxis;
  if (
    typeof value.horizontalAngleDeg !== "number" ||
    !Number.isFinite(value.horizontalAngleDeg) ||
    value.horizontalAngleDeg <= 0 ||
    value.horizontalAngleDeg >= 180 ||
    typeof value.verticalAngleDeg !== "number" ||
    !Number.isFinite(value.verticalAngleDeg) ||
    value.verticalAngleDeg <= 0 ||
    value.verticalAngleDeg >= 180 ||
    typeof value.maxRangeM !== "number" ||
    !Number.isFinite(value.maxRangeM) ||
    value.maxRangeM <= 0 ||
    !Array.isArray(axis) ||
    axis.length !== 3 ||
    !axis.every((entry) => typeof entry === "number" && Number.isFinite(entry)) ||
    Math.hypot(axis[0], axis[1], axis[2]) < 1e-8 ||
    value.coordinateFrame !== "sensor-local"
  ) return false;
  return true;
}

export function validateScientificFieldDataset(value: unknown): value is ScientificFieldDataset {
  if (!isRecord(value) || !Array.isArray(value.values)) return false;
  const componentCount = value.valueType === "scalar" ? 1 : value.valueType === "vector3" ? 3 : 0;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.meshId) &&
    ["vertex", "cell"].includes(String(value.association)) &&
    isNonEmptyString(value.fieldName) &&
    componentCount > 0 &&
    Number.isInteger(value.entityCount) && Number(value.entityCount) > 0 && Number(value.entityCount) <= 1_000_000 &&
    value.values.length === Number(value.entityCount) * componentCount &&
    value.values.every((entry) => typeof entry === "number" && Number.isFinite(entry)) &&
    isNonEmptyString(value.unit) &&
    isNonEmptyString(value.coordinateFrame) &&
    isNonEmptyString(value.solver) &&
    isNonEmptyString(value.solverVersion) &&
    isNonEmptyString(value.sourceFile) &&
    typeof value.checksumSha256 === "string" &&
    /^[a-f0-9]{64}$/i.test(value.checksumSha256) &&
    (value.meshGeometrySha256 === undefined || (typeof value.meshGeometrySha256 === "string" && /^[a-f0-9]{64}$/i.test(value.meshGeometrySha256))) &&
    isSupportedSchemaVersion("scientificField", String(value.schemaVersion)) &&
    isRecord(value.provenance) &&
    value.provenance.schemaVersion === value.schemaVersion &&
    validateProvenance(value.provenance)
  );
}

export function validateMassProperties(value: unknown): value is MassProperties {
  if (!isRecord(value)) return false;
  const vector3 = (candidate: unknown) =>
    Array.isArray(candidate) && candidate.length === 3 &&
    candidate.every((entry) => typeof entry === "number" && Number.isFinite(entry));
  const inertia = value.inertiaKgM2;
  return (
    typeof value.massKg === "number" && Number.isFinite(value.massKg) && value.massKg > 0 &&
    vector3(value.centerOfGravityM) &&
    (inertia === undefined || (
      Array.isArray(inertia) && inertia.length === 6 &&
      inertia.every((entry) => typeof entry === "number" && Number.isFinite(entry))
    )) &&
    isNonEmptyString(value.referenceFrame) &&
    isRecord(value.provenance) &&
    isSupportedSchemaVersion("platform", String(value.provenance.schemaVersion)) &&
    validateProvenance(value.provenance)
  );
}

export function validatePlatformDefinition(value: unknown): value is PlatformDefinition {
  if (!isRecord(value) || !isRecord(value.model)) return false;
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.name) ||
    !isNonEmptyString(value.version) ||
    !isRecord(value.provenance) || !isSupportedSchemaVersion("platform", String(value.provenance.schemaVersion)) ||
    !["air", "maritime", "unmanned"].includes(String(value.domain)) ||
    !["aircraft", "uav", "vessel", "usv"].includes(String(value.kind)) ||
    !isNonEmptyString(value.model.uri) ||
    !["glb", "gltf", "procedural"].includes(String(value.model.format)) ||
    !isNonEmptyString(value.model.coordinateSystem) ||
    value.model.unit !== "m" ||
    !Array.isArray(value.components) ||
    !Array.isArray(value.sensors) ||
    !isRecord(value.metadata) ||
    !validateProvenance(value.provenance) ||
    (value.massProperties !== undefined && !validateMassProperties(value.massProperties))
  ) return false;

  const componentIds = new Set<string>();
  for (const item of value.components) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.name) ||
      !isNonEmptyString(item.meshNode) ||
      !isRecord(item.properties) ||
      typeof item.visibleByDefault !== "boolean"
    ) return false;
    if (componentIds.has(item.id)) return false;
    componentIds.add(item.id);
  }

  for (const item of value.sensors) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.componentId) ||
      !componentIds.has(String(item.componentId)) ||
      !Array.isArray(item.position) ||
      item.position.length !== 3 ||
      !item.position.every((n) => typeof n === "number" && Number.isFinite(n)) ||
      !Array.isArray(item.orientation) ||
      ![3, 4].includes(item.orientation.length) ||
      !item.orientation.every((n) => typeof n === "number" && Number.isFinite(n)) ||
      (item.orientationFormat === "quaternion" && Math.hypot(...item.orientation) < 1e-8) ||
      (item.orientationFormat === "euler" && item.orientation.length !== 3) ||
      (item.orientationFormat === "quaternion" && item.orientation.length !== 4) ||
      !["euler", "quaternion"].includes(String(item.orientationFormat)) ||
      !["optical", "infrared", "radar", "navigation", "environmental", "comms"].includes(String(item.type)) ||
      !["online", "degraded", "offline", "unknown"].includes(String(item.status)) ||
      (item.fov !== undefined && !validateSensorFov(item.fov)) ||
      !isRecord(item.provenance) ||
      !isSupportedSchemaVersion("platform", String(item.provenance.schemaVersion)) ||
      !validateProvenance(item.provenance)
    ) return false;
  }

  return true;
}

export function validatePlatformRegistry(
  platforms: readonly unknown[],
): { valid: boolean; invalidIds: string[] } {
  const seen = new Set<string>();
  const invalidIds: string[] = [];

  for (const item of platforms) {
    const id = isRecord(item) && isNonEmptyString(item.id) ? item.id : "unknown";
    if (!validatePlatformDefinition(item) || seen.has(id)) invalidIds.push(id);
    seen.add(id);
  }

  return { valid: invalidIds.length === 0, invalidIds };
}
