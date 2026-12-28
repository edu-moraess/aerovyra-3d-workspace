import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Props = { onSelect: (name: string) => void; wireframe?: boolean; simulation?: boolean };

function Surface({ name, side = 1, onSelect, wireframe = false, color = '#687d8b', position = [0, 0.12, 0] as [number, number, number], points }: {
  name: string; side?: 1 | -1; onSelect: (name: string) => void; wireframe?: boolean; color?: string;
  position?: [number, number, number]; points: [number, number][];
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    points.forEach(([x, z], i) => i === 0 ? shape.moveTo(x * side, z) : shape.lineTo(x * side, z));
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: 0.035, bevelThickness: 0.025 });
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, [points, side]);
  return <mesh name={name} geometry={geometry} position={position} castShadow receiveShadow onClick={e => { e.stopPropagation(); onSelect(name); }}>
    <meshStandardMaterial color={color} roughness={0.68} metalness={0.28} wireframe={wireframe} />
  </mesh>;
}

function Part({ name, position, scale, color = '#718391', rotation = [0, 0, 0], onSelect, wireframe = false, geometry }: {
  name: string; position: [number, number, number]; scale: [number, number, number]; color?: string;
  rotation?: [number, number, number]; onSelect: (name: string) => void; wireframe?: boolean; geometry?: THREE.BufferGeometry;
}) {
  return <mesh name={name} position={position} scale={scale} rotation={rotation} geometry={geometry} castShadow receiveShadow onClick={e => { e.stopPropagation(); onSelect(name); }}>
    {!geometry && <boxGeometry args={[1, 1, 1]} />}
    <meshStandardMaterial color={color} roughness={0.62} metalness={0.32} wireframe={wireframe} />
  </mesh>;
}

export function Fighter({ onSelect, wireframe = false, simulation = false }: Props) {
  const root = useRef<THREE.Group>(null);
  const fuselage = useMemo(() => {
    const profile = [
      new THREE.Vector2(0.02, -5.3), new THREE.Vector2(0.16, -4.8), new THREE.Vector2(0.34, -3.7),
      new THREE.Vector2(0.58, -1.5), new THREE.Vector2(0.62, 1.7), new THREE.Vector2(0.53, 3.7),
      new THREE.Vector2(0.48, 4.7), new THREE.Vector2(0.43, 5.0), new THREE.Vector2(0, 5.0)
    ];
    const g = new THREE.LatheGeometry(profile, 32);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const wing = [[0.42, -2.15], [4.95, 0.55], [4.65, 1.12], [0.48, 0.52]] as [number, number][];
  const tail = [[0.28, 2.9], [2.15, 4.05], [1.92, 4.45], [0.25, 3.75]] as [number, number][];
  useFrame(({ clock }) => {
    if (root.current) {
      root.current.position.y = simulation ? Math.sin(clock.elapsedTime * 1.25) * 0.09 : 0;
      root.current.rotation.z = simulation ? Math.sin(clock.elapsedTime * 0.55) * 0.018 : 0;
    }
  });
  return <group ref={root} name="AEROVYRA-FX01-MULTIROLE">
    <mesh name="fuselage" geometry={fuselage} castShadow onClick={e => { e.stopPropagation(); onSelect('fuselage'); }}>
      <meshStandardMaterial color="#8799a5" metalness={0.34} roughness={0.58} wireframe={wireframe} />
    </mesh>
    <Surface name="left-delta-wing" side={-1} points={wing} onSelect={onSelect} wireframe={wireframe} color="#657b89" />
    <Surface name="right-delta-wing" points={wing} onSelect={onSelect} wireframe={wireframe} color="#657b89" />
    <Surface name="left-horizontal-tail" side={-1} points={tail} position={[0, 0.2, 0]} onSelect={onSelect} wireframe={wireframe} color="#536b79" />
    <Surface name="right-horizontal-tail" points={tail} position={[0, 0.2, 0]} onSelect={onSelect} wireframe={wireframe} color="#536b79" />
    <Part name="left-canted-fin" position={[-0.48, 0.85, 3.75]} scale={[0.16, 1.35, 1.25]} rotation={[0, 0, -0.18]} onSelect={onSelect} wireframe={wireframe} color="#526a78" />
    <Part name="right-canted-fin" position={[0.48, 0.85, 3.75]} scale={[0.16, 1.35, 1.25]} rotation={[0, 0, 0.18]} onSelect={onSelect} wireframe={wireframe} color="#526a78" />
    <Part name="canopy-frame" position={[0, 0.49, -1.65]} scale={[0.86, 0.56, 1.9]} color="#3e7187" onSelect={onSelect} wireframe={wireframe} />
    <mesh name="canopy-glass" position={[0, 0.72, -1.7]} scale={[0.36, 0.34, 0.86]} onClick={e => { e.stopPropagation(); onSelect('canopy-glass'); }}>
      <sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#4e9db5" metalness={0.55} roughness={0.18} transparent opacity={0.72} wireframe={wireframe} />
    </mesh>
    <Part name="left-air-intake" position={[-0.57, -0.12, 0.35]} scale={[0.34, 0.42, 1.35]} color="#344550" onSelect={onSelect} wireframe={wireframe} />
    <Part name="right-air-intake" position={[0.57, -0.12, 0.35]} scale={[0.34, 0.42, 1.35]} color="#344550" onSelect={onSelect} wireframe={wireframe} />
    <Part name="engine-exhaust" position={[0, 0.02, 4.85]} scale={[0.72, 0.72, 0.52]} color="#3b454d" onSelect={onSelect} wireframe={wireframe} />
    <Part name="nose-sensor" position={[0, -0.08, -5.12]} scale={[0.13, 0.13, 0.18]} color="#293943" onSelect={onSelect} wireframe={wireframe} />
    <Part name="left-wing-flap" position={[-2.35, -0.02, 0.95]} scale={[1.9, 0.08, 0.28]} color="#82939c" onSelect={onSelect} wireframe={wireframe} />
    <Part name="right-wing-flap" position={[2.35, -0.02, 0.95]} scale={[1.9, 0.08, 0.28]} color="#82939c" onSelect={onSelect} wireframe={wireframe} />
    <Part name="left-gear" position={[-1.15, -0.48, 0.75]} scale={[0.1, 0.72, 0.1]} color="#aab5bb" onSelect={onSelect} wireframe={wireframe} />
    <Part name="right-gear" position={[1.15, -0.48, 0.75]} scale={[0.1, 0.72, 0.1]} color="#aab5bb" onSelect={onSelect} wireframe={wireframe} />
    <Part name="nose-gear" position={[0, -0.42, -3.25]} scale={[0.1, 0.6, 0.1]} color="#aab5bb" onSelect={onSelect} wireframe={wireframe} />
  </group>;
}
