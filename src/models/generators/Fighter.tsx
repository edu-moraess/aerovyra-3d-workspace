import { useMemo } from 'react';
import * as THREE from 'three';

type PartProps = {
  name: string;
  position: [number, number, number];
  scale: [number, number, number];
  color?: string;
  rotation?: [number, number, number];
  onSelect: (name: string) => void;
  wireframe?: boolean;
};

function Part({ name, position, scale, color = '#8295a5', rotation = [0, 0, 0], onSelect, wireframe = false }: PartProps) {
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return (
    <mesh name={name} geometry={geometry} position={position} scale={scale} rotation={rotation} castShadow
      onClick={(event) => { event.stopPropagation(); onSelect(name); }}>
      <meshStandardMaterial color={color} roughness={0.72} metalness={0.2} wireframe={wireframe} />
    </mesh>
  );
}

export function Fighter({ onSelect, wireframe = false }: { onSelect: (name: string) => void; wireframe?: boolean }) {
  const body = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(0.28, 0.48, 8.5, 12, 1);
    geometry.rotateX(Math.PI / 2);
    return geometry;
  }, []);

  return (
    <group name="fighter-generic-single-engine">
      <mesh name="fuselage" geometry={body} castShadow onClick={(event) => { event.stopPropagation(); onSelect('fuselage'); }}>
        <meshStandardMaterial color="#98a6af" metalness={0.28} roughness={0.7} wireframe={wireframe} />
      </mesh>
      <Part name="left-wing" position={[-0.05, 0, -0.55]} scale={[8.4, 0.16, 1.9]} rotation={[0, 0, -0.035]} color="#718391" onSelect={onSelect} wireframe={wireframe} />
      <Part name="right-wing" position={[0.05, 0, -0.55]} scale={[8.4, 0.16, 1.9]} rotation={[0, 0, 0.035]} color="#718391" onSelect={onSelect} wireframe={wireframe} />
      <Part name="horizontal-tail-left" position={[-0.03, 0, 3.35]} scale={[3, 0.12, 0.8]} color="#718391" onSelect={onSelect} wireframe={wireframe} />
      <Part name="horizontal-tail-right" position={[0.03, 0, 3.35]} scale={[3, 0.12, 0.8]} color="#718391" onSelect={onSelect} wireframe={wireframe} />
      <Part name="vertical-tail" position={[0, 0.62, 3.2]} scale={[0.14, 1.3, 1]} color="#607482" onSelect={onSelect} wireframe={wireframe} />
      <Part name="canopy" position={[0, 0.34, -1.8]} scale={[0.56, 0.42, 1.4]} color="#43869e" onSelect={onSelect} wireframe={wireframe} />
      <Part name="engine-nozzle" position={[0, 0, 4.28]} scale={[0.56, 0.56, 0.32]} color="#48545e" onSelect={onSelect} wireframe={wireframe} />
      <Part name="nose" position={[0, 0, -4.3]} scale={[0.42, 0.42, 0.62]} color="#aab5bd" onSelect={onSelect} wireframe={wireframe} />
      <Part name="left-landing-gear" position={[-1.1, -0.55, 0.2]} scale={[0.12, 0.9, 0.12]} color="#a5b0b8" onSelect={onSelect} wireframe={wireframe} />
      <Part name="right-landing-gear" position={[1.1, -0.55, 0.2]} scale={[0.12, 0.9, 0.12]} color="#a5b0b8" onSelect={onSelect} wireframe={wireframe} />
      <Part name="nose-gear" position={[0, -0.55, -2.7]} scale={[0.12, 0.72, 0.12]} color="#a5b0b8" onSelect={onSelect} wireframe={wireframe} />
    </group>
  );
}