import { useGLTF } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';

type GLBModelProps = {
  url: string;
  scale?: number | [number, number, number];
  position?: [number, number, number];
} & Omit<ThreeElements['group'], 'scale' | 'position'>;

export function GLBModel({ url, scale = 1, position = [0, 0, 0], ...groupProps }: GLBModelProps) {
  const { scene } = useGLTF(url);
  return (
    <group position={position} scale={scale} {...groupProps}>
      <primitive object={scene.clone(true)} />
    </group>
  );
}

export function preloadGLB(url: string): void {
  useGLTF.preload(url);
}