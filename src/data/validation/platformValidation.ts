import type { PlatformDefinition, ProvenanceRecord } from "../../domain/platforms/contracts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isIsoDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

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

export function validatePlatformDefinition(value: unknown): value is PlatformDefinition {
  if (!isRecord(value) || !isRecord(value.model)) return false;
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.name) ||
    !isNonEmptyString(value.version) ||
    !["air", "maritime", "unmanned"].includes(String(value.domain)) ||
    !["aircraft", "uav", "vessel", "usv"].includes(String(value.kind)) ||
    !isNonEmptyString(value.model.uri) ||
    !["glb", "gltf", "procedural"].includes(String(value.model.format)) ||
    !isNonEmptyString(value.model.coordinateSystem) ||
    value.model.unit !== "m" ||
    !Array.isArray(value.components) ||
    !Array.isArray(value.sensors) ||
    !isRecord(value.metadata) ||
    !validateProvenance(value.provenance)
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
      !["euler", "quaternion"].includes(String(item.orientationFormat)) ||
      !["optical", "infrared", "radar", "navigation", "environmental", "comms"].includes(String(item.type)) ||
      !["online", "degraded", "offline", "unknown"].includes(String(item.status)) ||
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
