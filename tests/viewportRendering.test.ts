import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { applyMaterialViewMode } from "../src/core/materialViewState";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("viewport visibility regressions", () => {
  it("keeps mobile drawer backdrop from obscuring the whole workspace", () => {
    const css = source("src/styles.css");
    expect(css).toContain("background: rgba(2, 8, 13, 0.26);");
    expect(css).toContain("backdrop-filter: none;");
    expect(css).not.toContain("background: rgba(2, 8, 13, 0.62);");
  });

  it("uses restrained post-processing vignette and updates composer dimensions safely", () => {
    const post = source("src/core/PostProcessing.tsx");
    expect(post).toContain("vignette.uniforms.darkness.value = .3;");
    expect(post).toContain("if (size.width <= 0 || size.height <= 0) return;");
    expect(post.indexOf("composer.setPixelRatio(")).toBeLessThan(post.indexOf("composer.setSize("));
  });

  it("keeps the X-ray model readable instead of nearly transparent", () => {
    const scene = source("src/core/Scene.tsx");
    const materialModes = source("src/core/materialViewState.ts");
    expect(materialModes).toContain("target.opacity = 0.52;");
    expect(materialModes).not.toContain("target.opacity = 0.27;");
  });
});


describe("reversible Three.js material view modes", () => {
  it("restores original material appearance after cycling through every display mode", () => {
    const material = new THREE.MeshPhysicalMaterial({
      color: "#899ba4",
      emissive: "#126b7c",
      emissiveIntensity: 0.65,
      metalness: 0.34,
      roughness: 0.46,
      opacity: 0.87,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const clippingPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -2);
    material.clippingPlanes = [clippingPlane];
    material.clipShadows = true;

    const baseline = {
      color: material.color.getHex(),
      emissive: material.emissive.getHex(),
      emissiveIntensity: material.emissiveIntensity,
      metalness: material.metalness,
      roughness: material.roughness,
      opacity: material.opacity,
      transparent: material.transparent,
      depthWrite: material.depthWrite,
      depthTest: material.depthTest,
      side: material.side,
      clippingConstant: material.clippingPlanes?.[0]?.constant,
      clipShadows: material.clipShadows,
    };

    applyMaterialViewMode(material, "xray");
    expect(material.opacity).toBe(0.52);
    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.emissiveIntensity).toBe(0.32);

    applyMaterialViewMode(material, "blueprint");
    expect(material.wireframe).toBe(true);
    expect(material.transparent).toBe(false);

    applyMaterialViewMode(material, "wireframe");
    expect(material.wireframe).toBe(true);

    applyMaterialViewMode(material, "normal");
    expect({
      color: material.color.getHex(),
      emissive: material.emissive.getHex(),
      emissiveIntensity: material.emissiveIntensity,
      metalness: material.metalness,
      roughness: material.roughness,
      opacity: material.opacity,
      transparent: material.transparent,
      depthWrite: material.depthWrite,
      depthTest: material.depthTest,
      side: material.side,
      clippingConstant: material.clippingPlanes?.[0]?.constant,
      clipShadows: material.clipShadows,
    }).toEqual(baseline);

    material.dispose();
  });

  it("keeps model materials under one reversible mode controller", () => {
    const scene = source("src/core/Scene.tsx");
    expect(scene).toContain('applyMaterialViewMode(');
    expect(scene).toContain('wireframe={false}');
    expect(scene).toContain('const previousIntensity = scene.environmentIntensity;');
    expect(scene).toContain('scene.environmentIntensity = previousIntensity;');
    expect(scene).toContain('const previousFog = scene.fog;');
    expect(scene).toContain('scene.fog = previousFog;');
  });
});
