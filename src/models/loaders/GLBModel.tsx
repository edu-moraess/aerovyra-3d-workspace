import { Suspense, useState } from "react";
import { Html, useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { RuntimeBoundary } from "../../ui/RuntimeBoundary";

type GLBModelProps = {
  url: string;
  scale?: number | [number, number, number];
  position?: [number, number, number];
} & Omit<ThreeElements["group"], "scale" | "position">;

function AssetPlaceholder({
  status,
  url,
  onRetry,
}: {
  status: "loading" | "error";
  url: string;
  onRetry?: () => void;
}) {
  const label = status === "loading" ? "CARREGANDO ASSET 3D" : "FALHA AO CARREGAR ASSET";
  return (
    <group>
      <mesh>
        <boxGeometry args={[2, 0.8, 1]} />
        <meshStandardMaterial color={status === "loading" ? "#4b8495" : "#a45f50"} wireframe />
      </mesh>
      <Html position={[0, 1.15, 0]} center>
        <div className="glb-state" role="status">
          <strong>{label}</strong>
          <small>{url.split("/").pop() || "Modelo GLB/GLTF"}</small>
          {status === "error" && onRetry ? (
            <button type="button" onClick={onRetry}>Tentar novamente</button>
          ) : (
            <small>O placeholder mantém a referência visual na cena.</small>
          )}
        </div>
      </Html>
    </group>
  );
}

function GLBModelContent({
  url,
  scale = 1,
  position = [0, 0, 0],
  ...groupProps
}: GLBModelProps) {
  const { scene } = useGLTF(url);
  return (
    <group position={position} scale={scale} {...groupProps}>
      <primitive object={scene.clone(true)} />
    </group>
  );
}

export function GLBModel(props: GLBModelProps) {
  const [attempt, setAttempt] = useState(0);
  const retry = () => {
    useGLTF.clear(props.url);
    setAttempt((value) => value + 1);
  };

  return (
    <RuntimeBoundary
      key={`${props.url}:${attempt}`}
      fallback={
        <AssetPlaceholder status="error" url={props.url} onRetry={retry} />
      }
    >
      <Suspense fallback={<AssetPlaceholder status="loading" url={props.url} />}>
        <GLBModelContent {...props} />
      </Suspense>
    </RuntimeBoundary>
  );
}

export function preloadGLB(url: string): void {
  useGLTF.preload(url);
}
