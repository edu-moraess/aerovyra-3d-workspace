import * as THREE from "three";
import type { SensorDefinition } from "../../domain/platforms/contracts";

export function buildSensorFovGeometry(sensor: SensorDefinition): THREE.BufferGeometry | null {
  const fov = sensor.fov;
  if (!fov) return null;
  const direction = new THREE.Vector3(...fov.boresightAxis).normalize();
  const referenceUp = Math.abs(direction.y) > 0.96
    ? new THREE.Vector3(1, 0, 0)
    : new THREE.Vector3(0, 1, 0);
  const right = referenceUp.clone().cross(direction).normalize();
  const up = direction.clone().cross(right).normalize();
  const halfWidth = Math.tan(THREE.MathUtils.degToRad(fov.horizontalAngleDeg / 2)) * fov.maxRangeM;
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(fov.verticalAngleDeg / 2)) * fov.maxRangeM;
  const center = direction.clone().multiplyScalar(fov.maxRangeM);
  const corners = [
    center.clone().addScaledVector(right, -halfWidth).addScaledVector(up, halfHeight),
    center.clone().addScaledVector(right, halfWidth).addScaledVector(up, halfHeight),
    center.clone().addScaledVector(right, halfWidth).addScaledVector(up, -halfHeight),
    center.clone().addScaledVector(right, -halfWidth).addScaledVector(up, -halfHeight),
  ];
  const vertices = [new THREE.Vector3(0, 0, 0), ...corners];
  const positions = new Float32Array(vertices.flatMap((point) => [point.x, point.y, point.z]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  const orientation = sensor.orientationFormat === "euler"
    ? new THREE.Quaternion().setFromEuler(new THREE.Euler(
        sensor.orientation[0], sensor.orientation[1], sensor.orientation[2], "XYZ",
      ))
    : new THREE.Quaternion(
        sensor.orientation[0], sensor.orientation[1], sensor.orientation[2], sensor.orientation[3] ?? 1,
      ).normalize();
  geometry.applyQuaternion(orientation);
  geometry.computeVertexNormals();
  return geometry;
}

