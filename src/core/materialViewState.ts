import * as THREE from "three";

type ViewMaterial = THREE.Material & {
  color?: THREE.Color;
  emissive?: THREE.Color;
  emissiveIntensity?: number;
  wireframe?: boolean;
  metalness?: number;
  roughness?: number;
};

type MaterialBaseline = {
  color?: number;
  emissive?: number;
  emissiveIntensity?: number;
  wireframe?: boolean;
  transparent: boolean;
  opacity: number;
  depthWrite: boolean;
  depthTest: boolean;
  metalness?: number;
  roughness?: number;
  side: THREE.Side;
  alphaTest: number;
  blending: THREE.Blending;
  clippingPlanes: THREE.Plane[] | null;
  clipShadows: boolean;
};

const baselines = new WeakMap<THREE.Material, MaterialBaseline>();

function getBaseline(material: ViewMaterial): MaterialBaseline {
  const cached = baselines.get(material);
  if (cached) return cached;

  const baseline: MaterialBaseline = {
    color: material.color?.getHex(),
    emissive: material.emissive?.getHex(),
    emissiveIntensity: material.emissiveIntensity,
    wireframe: material.wireframe,
    transparent: material.transparent,
    opacity: material.opacity,
    depthWrite: material.depthWrite,
    depthTest: material.depthTest,
    metalness: material.metalness,
    roughness: material.roughness,
    side: material.side,
    alphaTest: material.alphaTest,
    blending: material.blending,
    clippingPlanes: material.clippingPlanes?.map((plane) => plane.clone()) ?? null,
    clipShadows: material.clipShadows,
  };
  baselines.set(material, baseline);
  return baseline;
}

export function applyMaterialViewMode(
  material: THREE.Material,
  mode: "normal" | "xray" | "blueprint" | "wireframe",
): void {
  const target = material as ViewMaterial;
  const baseline = getBaseline(target);

  if (mode === "normal") {
    if (target.color && baseline.color !== undefined) target.color.setHex(baseline.color);
    if (target.emissive && baseline.emissive !== undefined) target.emissive.setHex(baseline.emissive);
    if (target.emissiveIntensity !== undefined && baseline.emissiveIntensity !== undefined) target.emissiveIntensity = baseline.emissiveIntensity;
    if (target.wireframe !== undefined && baseline.wireframe !== undefined) target.wireframe = baseline.wireframe;
    target.transparent = baseline.transparent;
    target.opacity = baseline.opacity;
    target.depthWrite = baseline.depthWrite;
    target.depthTest = baseline.depthTest;
    if (target.metalness !== undefined && baseline.metalness !== undefined) target.metalness = baseline.metalness;
    if (target.roughness !== undefined && baseline.roughness !== undefined) target.roughness = baseline.roughness;
    target.side = baseline.side;
    target.alphaTest = baseline.alphaTest;
    target.blending = baseline.blending;
    target.clippingPlanes = baseline.clippingPlanes?.map((plane) => plane.clone()) ?? null;
    target.clipShadows = baseline.clipShadows;
  } else if (mode === "xray") {
    target.color?.set("#63d7e8");
    target.emissive?.set("#123d48");
    if (target.emissiveIntensity !== undefined) target.emissiveIntensity = 0.32;
    if (target.wireframe !== undefined) target.wireframe = false;
    target.transparent = true;
    target.opacity = 0.52;
    target.depthWrite = false;
    target.side = THREE.DoubleSide;
    if (target.metalness !== undefined) target.metalness = 0.18;
    if (target.roughness !== undefined) target.roughness = 0.38;
  } else {
    target.color?.set(mode === "blueprint" ? "#22d3ee" : (baseline.color ?? 0x8aa0aa));
    if (target.wireframe !== undefined) target.wireframe = true;
    target.transparent = false;
    target.opacity = 1;
    target.depthWrite = true;
    target.depthTest = true;
    if (target.emissive) target.emissive.set("#000000");
    if (target.emissiveIntensity !== undefined) target.emissiveIntensity = 0;
  }

  target.needsUpdate = true;
}
