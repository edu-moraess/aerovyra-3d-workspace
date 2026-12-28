import type { ScientificFieldDataset } from "../../domain/platforms/contracts";
import { validateScientificFieldDataset } from "../validation/platformValidation";

export interface ScientificFieldFile {
  format: "aerovyra.scientific-field";
  dataset: ScientificFieldDataset;
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
}

/**
 * JSON import envelope. checksumSha256 is the SHA-256 of the canonical
 * JSON.stringify(dataset.values) UTF-8 payload, not a checksum of the envelope.
 */
export async function parseScientificFieldFile(
  text: string,
  uploadedFilename: string,
): Promise<ScientificFieldDataset> {
  if (new TextEncoder().encode(text).byteLength > 32 * 1024 * 1024) throw new Error("File exceeds the 32 MiB import limit.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON. Expected an AEROVYRA scientific-field envelope.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Scientific-field envelope must be a JSON object.");
  }
  const envelope = parsed as Record<string, unknown>;
  if (envelope.format !== "aerovyra.scientific-field" || !validateScientificFieldDataset(envelope.dataset)) {
    throw new Error("Unsupported format or invalid scientific-field metadata/value cardinality.");
  }
  const dataset = envelope.dataset;
  if (dataset.sourceFile !== uploadedFilename) {
    throw new Error("sourceFile must exactly match the uploaded filename.");
  }
  const actualChecksum = await sha256Hex(JSON.stringify(dataset.values));
  if (actualChecksum.toLowerCase() !== dataset.checksumSha256.toLowerCase()) {
    throw new Error("SHA-256 mismatch: values payload does not match checksumSha256.");
  }
  return dataset;
}
