import { useEffect, useMemo, useRef } from "react";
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

function clamp01(value: number) { return Math.max(0, Math.min(1, value)); }
function Atmosphere({ night, sea }: { night: boolean; sea: boolean }) {
  const geometry = useMemo(() => {
    const sphere = new T.SphereGeometry(240, 40, 24);
    const positions = sphere.attributes.position;
    const colors: number[] = [];
    const zenith = new T.Color(night ? '#07121e' : sea ? '#3d7186' : '#607d8b');
    const horizon = new T.Color(night ? '#172d3b' : sea ? '#9ab8c1' : '#a5b3b5');
    const low = new T.Color(night ? '#111d28' : sea ? '#496c79' : '#5c6b6d');
    const color = new T.Color();
    for (let i = 0; i < positions.count; i += 1) {
      const y = positions.getY(i) / 240;
      color.copy(horizon).lerp(zenith, clamp01((y + 0.08) / 0.92));
      if (y < -0.08) color.copy(low).lerp(horizon, clamp01((y + 1) / 0.92));
      colors.push(color.r, color.g, color.b);
    }
    sphere.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    return sphere;
  }, [night, sea]);
  return <mesh geometry={geometry} renderOrder={-10}><meshBasicMaterial vertexColors side={T.BackSide} depthWrite={false} fog={false} /></mesh>;
}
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
        roughness={0.24}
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
        <group key={sensor.id} position={sensor.position}>
          <mesh name={sensor.id} onClick={(event) => { event.stopPropagation(); onSelect('Sensor · ' + sensor.id); }}>
            <sphereGeometry args={[0.16, 20, 16]} />
            <meshStandardMaterial color='#62d2e5' emissive='#1a7288' emissiveIntensity={1.1} roughness={0.25} metalness={0.35} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.29, 0.018, 6, 32]} />
            <meshBasicMaterial color='#62d2e5' transparent opacity={0.72} />
          </mesh>
          <mesh><sphereGeometry args={[0.035, 8, 8]} /><meshBasicMaterial color='#d8fbff' /></mesh>
        </group>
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
      <color attach="background" args={[night ? "#08131d" : sea ? "#173440" : "#111d27"]} />
      <Atmosphere night={night} sea={sea} />
      <ambientLight intensity={night ? 0.5 : 0.75} />
      <hemisphereLight args={["#c6dce6", "#263c46", 1]} />
      <directionalLight
        position={[16, 22, -12]}
        intensity={night ? 1.35 : 2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={180}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
      />
      <pointLight position={[-12, 8, 12]} intensity={0.75} color="#5eafca" />
      <pointLight position={[10, 4, 8]} intensity={0.32} color="#d4e6ec" />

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
