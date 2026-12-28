export const SUPPORTED_SCHEMA_VERSIONS = {
  platform: ["platform.v1"],
  telemetry: ["telemetry.v1"],
  scientificField: ["scientific-field.v1"],
} as const;

export type SchemaFamily = keyof typeof SUPPORTED_SCHEMA_VERSIONS;

export function isSupportedSchemaVersion(
  family: SchemaFamily,
  version: string,
): boolean {
  return (SUPPORTED_SCHEMA_VERSIONS[family] as readonly string[]).includes(version);
}
