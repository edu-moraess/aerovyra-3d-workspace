import type { DataOrigin, ProvenanceRecord } from "../../domain/platforms/contracts";
import { isSupportedSchemaVersion } from "../schemas/schemaVersions";
import { validateProvenance } from "./platformValidation";

export interface WorkspaceTelemetrySnapshot {
  time: number;
  receivedAt: number;
  sequence: number;
  altitude: number;
  speed: number;
  heading: number;
  pitch: number;
  roll: number;
  heave: number;
  trim: number;
  units: Record<string, string>;
  origin: DataOrigin;
  schemaVersion: string;
  provenance: ProvenanceRecord;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function validateWorkspaceTelemetrySnapshot(
  value: unknown,
): value is WorkspaceTelemetrySnapshot {
  if (!isRecord(value) || !isRecord(value.units) || !isRecord(value.provenance)) return false;
  const units = value.units;
  const numericFields = [
    "time", "receivedAt", "sequence", "altitude", "speed",
    "heading", "pitch", "roll", "heave", "trim",
  ];
  if (!numericFields.every((field) =>
    typeof value[field] === "number" && Number.isFinite(value[field])
  )) return false;

  const requiredUnits = ["altitude", "speed", "heading", "pitch", "roll", "heave", "trim"];
  return (
    Number.isInteger(value.sequence) &&
    requiredUnits.every((key) => typeof units[key] === "string" && String(units[key]).trim().length > 0) &&
    Number(value.time) >= 0 &&
    Number(value.receivedAt) >= 0 &&
    Number(value.sequence) >= 0 &&
    ["measured", "simulated", "illustrative"].includes(String(value.origin)) &&
    isSupportedSchemaVersion("telemetry", String(value.schemaVersion)) &&
    Object.keys(units).length === 7 &&
    Object.entries(units).every(([key, unit]) =>
      ["altitude", "speed", "heading", "pitch", "roll", "heave", "trim"].includes(key) &&
      typeof unit === "string" && unit.trim().length > 0
    ) &&
    validateProvenance(value.provenance) &&
    value.provenance.origin === value.origin &&
    value.provenance.schemaVersion === value.schemaVersion
  );
}
