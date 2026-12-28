import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as T from "three";
import { PlatformModel } from "../models/generators/PlatformModels";
import { getPlatformById } from "../domain/platforms/registry";
import { useLayerStore } from "../store/layerStore";
import {
  useWorkspaceStore,
  type Platform,
  type View,
} from "../store/workspaceStore";

const platformCatalogId: Record<Platform, string> = {
  aircraft: "FX-01",
  uav: "UAV-02",
  vessel: "NV-01",
  usv: "USV-03",
};

function Ocean({ night }: { night: boolean }) {
  const ref = useRef<T.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.z = Math.sin(clock.elapsedTime * 0.12) * 0.1;
  });
  return (
    <mesh
      ref={ref}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.5, 0]}
      receiveShadow
    >
      <planeGeometry args={[260, 260, 120, 120]} />
      <meshStandardMaterial
        color={night ? "#071a29" : "#17485d"}
        metalness={0.5}
        roughness={0.35}
      />
    </mesh>
  );
}

function Rig() {
  const { camera } = useThree();
  const view = useWorkspaceStore((state) => state.view);
  const platform = useWorkspaceStore((state) => state.platform);
  const controls = useRef<any>(null);

  useEffect(() => {
    const distance =
      platform === "vessel" ? 34 : platform === "usv" ? 24 : platform === "uav" ? 15 : 18;
    const positions: Record<View, [number, number, number]> = {
      iso: [distance, distance * 0.7, -distance],
      top: [0, distance * 2, 0.001],
      bottom: [0, -distance * 2, 0.001],
      front: [0, 3, -distance * 1.6],
      back: [0, 3, distance * 1.6],
      left: [-distance * 1.6, 3, 0],
      right: [distance * 1.6, 3, 0],
    };
    camera.position.set(...positions[view]);
    camera.up.set(0, 1, 0);
    if (view === "top") camera.up.set(0, 0, -1);
    if (view === "bottom") camera.up.set(0, 0, 1);
    camera.lookAt(0, 0, 0);
    controls.current?.target.set(0, 0, 0);
    controls.current?.update();
  }, [camera, view, platform]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={140}
    />
  );
}

function SensorMarkers({ onSelect }: { onSelect: (name: string) => void }) {
  const platform = useWorkspaceStore((state) => state.platform);
  const definition = getPlatformById(platformCatalogId[platform]);

  if (!definition) return null;

  return (
    <group name="illustrative-sensor-markers">
      {definition.sensors.map((sensor) => (
        <mesh
          key={sensor.id}
          name={sensor.id}
          position={sensor.position}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(`Sensor · ${sensor.id}`);
          }}
        >
          <sphereGeometry args={[0.18, 16, 12]} />
          <meshStandardMaterial
            color="#62d2e5"
            emissive="#1a7288"
            emissiveIntensity={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function World({ onSelect }: { onSelect: (name: string) => void }) {
  const platform = useWorkspaceStore((state) => state.platform);
  const display = useWorkspaceStore((state) => state.display);
  const simulation = useWorkspaceStore((state) => state.simulation);
  const night = useWorkspaceStore((state) => state.night);
  const layers = useLayerStore((state) => state.enabled);
  const sea = platform === "vessel" || platform === "usv";
  const { scene } = useThree();

  useEffect(() => {
    scene.fog = layers["domain-context"]
      ? new T.Fog(night ? "#08131d" : sea ? "#193744" : "#192832", 45, 180)
      : null;
    return () => {
      scene.fog = null;
    };
  }, [scene, night, sea, layers["domain-context"]]);

  return (
    <>
      <color attach="background" args={[night ? "#08131d" : sea ? "#173440" : "#111d27]} />
      <ambientLight intensity={night ? 0.5 : 0.75} />
      <hemisphereLight args={["#c6dce6", "#263c46", 1]} />
      <directionalLight
        position={[16, 22, -12]}
        intensity={night ? 1.2 : 2.3}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={[-12, 8, 12]} intensity={0.65} color="#5eafca" />

      {layers["domain-context"] && sea ? (
        <>
          <Ocean night={night} />
          <gridHelper args={[260, 65, "#46788b", "#244c5c"]} position={[0, -1.48, 0]} />
        </>
      ) : null}
      {layers["domain-context"] && !sea ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
            <planeGeometry args={[260, 260]} />
            <meshStandardMaterial color={night ? "#121c25" : "#354044"} />
          </mesh>
          <gridHelper args={[260, 130, "#647b85", "#354a55"]} position={[0, -1.48, 0]} />
        </>
      ) : null}

      {layers.geometry ? (
        <PlatformModel
          platform={platform}
          onSelect={onSelect}
          wireframe={display === "wireframe"}
          simulation={simulation && layers["dynamic-state"]}
        />
      ) : null}
      {layers.sensors ? <SensorMarkers onSelect={onSelect} /> : null}
      <Rig />
    </>
  );
}

export default function Scene({ onSelect }: { onSelect: (name: string) => void }) {
  const camera = useWorkspaceStore((state) => state.camera);

  return (
    <Canvas
      orthographic={camera === "orthographic"}
      dpr={[1, 1.5]}
      shadows
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{
        position: [18, 13, -18],
        fov: 40,
        near: 0.1,
        far: 500,
        zoom: camera === "orthographic" ? 12 : 1,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = T.SRGBColorSpace;
        gl.toneMapping = T.ACESFilmicToneMapping;
      }}
    >
      <World onSelect={onSelect} />
    </Canvas>
  );
}
