import * as THREE from "three";
import type { Platform } from "../store/workspaceStore";

export type ForwardAxis = "+Z" | "-Z";

export const PLATFORM_FORWARD_AXIS: Readonly<Record<Platform, ForwardAxis>> = {
  aircraft: "-Z",
  uav: "-Z",
  vessel: "-Z",
  usv: "-Z",
  "gripen-e": "-Z",
  f35a: "-Z",
  mq9b: "-Z",
  "quad-uav": "-Z",
  frigate: "-Z",
  "patrol-vessel": "-Z",
};

export interface PlatformBounds {
  box: THREE.Box3;
  center: THREE.Vector3;
  size: THREE.Vector3;
  length: number;
  span: number;
  height: number;
  forwardAxis: ForwardAxis;
}

/**
 * Bounds only structural meshes. Any object marked excludeFromBounds also
 * excludes its descendants, so annotations and future simulation layers can
 * safely live beside the platform model without changing its dimensions.
 */
export function computeStructuralBounds(root: THREE.Object3D): THREE.Box3 {
  root.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().makeEmpty();

  root.traverse((object) => {
    let ancestor: THREE.Object3D | null = object;
    while (ancestor && ancestor !== root.parent) {
      if (ancestor.userData.excludeFromBounds === true) return;
      if (ancestor === root) break;
      ancestor = ancestor.parent;
    }

    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;

    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (!mesh.geometry.boundingBox) return;

    const meshBounds = mesh.geometry.boundingBox.clone();
    meshBounds.applyMatrix4(mesh.matrixWorld);
    bounds.union(meshBounds);
  });

  return bounds;
}

export function getPlatformBounds(root: THREE.Object3D, platform: Platform): PlatformBounds | null {
  const box = computeStructuralBounds(root);
  if (box.isEmpty()) return null;

  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  if (![size.x, size.y, size.z].every((value) => Number.isFinite(value) && value > 0)) return null;

  return {
    box,
    center,
    size,
    length: size.z,
    span: size.x,
    height: size.y,
    forwardAxis: PLATFORM_FORWARD_AXIS[platform],
  };
}
