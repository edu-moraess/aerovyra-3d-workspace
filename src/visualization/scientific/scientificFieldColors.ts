import * as THREE from "three";

export function getScalarRange(values: readonly number[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return { min, max };
}

export function createScientificFieldColorAttribute(values: readonly number[], displayRange?: { min: number; max: number }): THREE.Float32BufferAttribute {
  if (values.length === 0 || !values.every(Number.isFinite)) {
    throw new Error("Scientific field values must be a non-empty finite numeric array.");
  }
  let dataMin = Infinity;
  let dataMax = -Infinity;
  for (const value of values) {
    dataMin = Math.min(dataMin, value);
    dataMax = Math.max(dataMax, value);
  }
  const min = displayRange && Number.isFinite(displayRange.min) && displayRange.min < displayRange.max ? displayRange.min : dataMin;
  const max = displayRange && Number.isFinite(displayRange.max) && displayRange.max > min ? displayRange.max : dataMax;
  const span = max - min;
  const colors = new Float32Array(values.length * 3);
  const color = new THREE.Color();
  values.forEach((value, index) => {
    const normalized = span > 0 ? THREE.MathUtils.clamp((value - min) / span, 0, 1) : 0.5;
    color.setHSL((1 - normalized) * 0.66, 0.88, 0.52);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  });
  return new THREE.Float32BufferAttribute(colors, 3);
}

export function scalarValues(dataset: { valueType: "scalar" | "vector3"; values: number[] }): number[] {
  if (dataset.valueType === "scalar") return dataset.values;
  const magnitudes: number[] = [];
  for (let i = 0; i < dataset.values.length; i += 3) {
    magnitudes.push(Math.hypot(dataset.values[i], dataset.values[i + 1], dataset.values[i + 2]));
  }
  return magnitudes;
}
