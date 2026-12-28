import * as THREE from "three";

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
}

/**
 * Stable geometry fingerprint contract: JSON.stringify of the ordered
 * position triples and ordered index array (or null for non-indexed geometry).
 * This intentionally detects reordered vertices and topology changes.
 */
export async function scientificMeshGeometrySha256(
  positions: readonly number[],
  indices: readonly number[] | null,
): Promise<string> {
  if (positions.length === 0 || positions.length % 3 !== 0 ||
      !positions.every(Number.isFinite) ||
      (indices !== null && (!indices.every((value) => Number.isInteger(value) && value >= 0 && value < positions.length / 3)))) {
    throw new Error("Mesh geometry fingerprint requires finite XYZ positions and valid indices.");
  }
  return sha256Hex(JSON.stringify({ positions, indices }));
}
