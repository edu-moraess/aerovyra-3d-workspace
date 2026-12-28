import type { TelemetrySample } from "../../domain/platforms/contracts";
import { isSupportedSchemaVersion } from "../schemas/schemaVersions";
import { validateProvenance } from "./platformValidation";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isVector = (value: unknown, lengths: readonly number[] = [3]): value is number[] =>
  Array.isArray(value) &&
  lengths.includes(value.length) &&
  value.every(isFiniteNumber);

const isUnitsRecord = (value: unknown): value is Record<string, string> =>
  isRecord(value) &&
  Object.keys(value).length > 0 &&
  Object.entries(value).every(([key, unit]) =>
    key.trim().length > 0 && typeof unit === "string" && unit.trim().length > 0
  );

export function validateTelemetrySample(value: unknown): value is TelemetrySample {
  if (!isRecord(value) || !isRecord(value.state) || !isRecord(value.quality)) return false;

  if (
    !isRecord(value.provenance) ||
    !validateProvenance(value.provenance) ||
    !isSupportedSchemaVersion("telemetry", String(value.schemaVersion)) ||
    value.provenance.schemaVersion !== value.schemaVersion ||
    value.provenance.origin !== value.origin ||
    typeof value.platformId !== "string" || value.platformId.trim().length === 0 ||
    typeof value.subsystemId !== "string" || value.subsystemId.trim().length === 0 ||
    !isFiniteNumber(value.timestamp) || value.timestamp < 0 ||
    !isFiniteNumber(value.receivedAt) || value.receivedAt < 0 ||
    !Number.isInteger(value.sequence) || Number(value.sequence) < 0 ||
    !["measured", "simulated", "illustrative"].includes(String(value.origin)) ||
    typeof value.coordinateSystem !== "string" || value.coordinateSystem.trim().length === 0 ||
    !isUnitsRecord(value.units) ||
    typeof value.quality.valid !== "boolean" ||
    typeof value.quality.sourceId !== "string" || value.quality.sourceId.trim().length === 0 ||
    (value.quality.confidence !== undefined &&
      (!isFiniteNumber(value.quality.confidence) || value.quality.confidence < 0 || value.quality.confidence > 1))
  ) return false;

  const state = value.state;
  if (
    (state.position !== undefined && !isVector(state.position)) ||
    (state.attitude !== undefined && !isVector(state.attitude, [3, 4])) ||
    (state.velocity !== undefined && !isVector(state.velocity)) ||
    (state.angularRate !== undefined && !isVector(state.angularRate))
  ) return false;

  return true;
}
