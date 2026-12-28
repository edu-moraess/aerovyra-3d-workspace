import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { computeStructuralBounds, getPlatformBounds, PLATFORM_FORWARD_AXIS } from "../src/core/platformGeometry";
import { distance3D } from "../src/core/measurement";
import { PLATFORM_REGISTRY } from "../src/domain/platforms/registry";

describe("distance3D", () => {
  it("calcula distância euclidiana em metros", () => {
    expect(distance3D({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 })).toBe(5);
  });
});

describe("structural platform bounds", () => {
  it("ignora auxiliares e descendentes marcados para exclusão", () => {
    const root = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 10));
    root.add(hull);

    const helpers = new THREE.Group();
    helpers.userData.excludeFromBounds = true;
    helpers.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100)));
    root.add(helpers);

    const bounds = computeStructuralBounds(root);
    expect(bounds.getSize(new THREE.Vector3()).toArray()).toEqual([4, 2, 10]);
  });

  it("retorna comprimento, envergadura e altura positivos a partir da geometria estrutural", () => {
    const root = new THREE.Group();
    root.add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 11.6)));
    const result = getPlatformBounds(root, "aircraft");

    expect(result).not.toBeNull();
    expect(result?.length).toBeCloseTo(11.6);
    expect(result?.span).toBeCloseTo(4.2);
    expect(result?.height).toBeCloseTo(1.8);
    expect(result?.forwardAxis).toBe("-Z");
  });

  it("declara o eixo longitudinal para todas as dez plataformas do catálogo", () => {
    const registryIds = PLATFORM_REGISTRY.map((platform) => platform.id);
    const platformKeys = Object.keys(PLATFORM_FORWARD_AXIS).sort();
    expect(platformKeys).toHaveLength(10);
    expect(platformKeys).toEqual(expect.arrayContaining([
      "aircraft", "uav", "vessel", "usv", "gripen-e", "f35a", "mq9b",
      "quad-uav", "frigate", "patrol-vessel",
    ]));
    expect(registryIds).toEqual([
      "FX-01", "UAV-02", "NV-01", "USV-03", "GRIPEN-E",
      "F-35A", "MQ-9B", "QUAD-UAV", "FRIGATE-01", "OPV-01",
    ]);
  });
});
