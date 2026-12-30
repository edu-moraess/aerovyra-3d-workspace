import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useWorkspaceStore } from "../../store/workspaceStore";
import { ReferencePlatformModel, type ReferencePlatformId } from "./ReferencePlatforms";

type Platform = "aircraft" | "vessel" | "uav" | "usv" | ReferencePlatformId;
type ModelProps = {
  onSelect: (name: string) => void;
  wireframe?: boolean;
  simulation?: boolean;
  platform: Platform;
};

const palette = {
  airframe: "#899ba4",
  airframeDark: "#536b78",
  edge: "#b8c7cc",
  glass: "#28566b",
  accent: "#53b9ca",
  deck: "#74868e",
  hull: "#344e5d",
  dark: "#1c303a",
};

function useLoftGeometry({
  sections,
  radialSegments = 32,
}: {
  sections: Array<{ z: number; rx: number; ry: number; y?: number }>;
  radialSegments?: number;
}) {
  const geometry = useMemo(() => {
    // Catmull-Rom interpolation increases longitudinal resolution while
    // preserving the authored stations and overall platform dimensions.
    const sample = (a: number, b: number, c: number, d: number, t: number) =>
      0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t +
        (-a + 3 * b - 3 * c + d) * t * t * t);
    const dense: typeof sections = [];
    const subdivisions = 6;
    for (let i = 0; i < sections.length - 1; i += 1) {
      const p0 = sections[Math.max(0, i - 1)];
      const p1 = sections[i];
      const p2 = sections[i + 1];
      const p3 = sections[Math.min(sections.length - 1, i + 2)];
      for (let step = 0; step < subdivisions; step += 1) {
        const t = step / subdivisions;
        dense.push({
          z: sample(p0.z, p1.z, p2.z, p3.z, t),
          rx: Math.max(0.015, sample(p0.rx, p1.rx, p2.rx, p3.rx, t)),
          ry: Math.max(0.015, sample(p0.ry, p1.ry, p2.ry, p3.ry, t)),
          y: sample(p0.y ?? 0, p1.y ?? 0, p2.y ?? 0, p3.y ?? 0, t),
        });
      }
    }
    dense.push(sections[sections.length - 1]);
    const vertices: number[] = [];
    const indices: number[] = [];
    dense.forEach((section) => {
      for (let i = 0; i <= radialSegments; i += 1) {
        const angle = (i / radialSegments) * Math.PI * 2;
        vertices.push(Math.cos(angle) * section.rx,
          (section.y ?? 0) + Math.sin(angle) * section.ry, section.z);
      }
    });
    for (let ring = 0; ring < dense.length - 1; ring += 1) {
      for (let i = 0; i < radialSegments; i += 1) {
        const a = ring * (radialSegments + 1) + i;
        const b = a + radialSegments + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }, [sections, radialSegments]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function Part({
  name, position, scale, color = palette.airframe, wireframe = false, onSelect, geometry, rotation,
}: {
  name: string; position: [number, number, number]; scale?: [number, number, number]; color?: string;
  wireframe?: boolean; onSelect: (name: string) => void; geometry?: THREE.BufferGeometry; rotation?: [number, number, number];
}) {
  const [hovered, setHovered] = useState(false);
  const selected = useWorkspaceStore((state) => state.selectedPart === name);
  return (
    <mesh name={name} position={position} scale={scale} rotation={rotation} geometry={geometry}
      castShadow receiveShadow
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => { event.stopPropagation(); onSelect(name); }}>
      {!geometry && <RoundedBox args={[1, 1, 1]} radius={0.075} smoothness={3} />}
      <meshPhysicalMaterial color={hovered || selected ? "#b2eaf0" : color} metalness={0.34} roughness={0.46}
        clearcoat={0.28} emissive={hovered || selected ? "#126b7c" : "#000000"} emissiveIntensity={selected ? 0.9 : hovered ? 0.65 : 0}
        wireframe={wireframe} />
      {(hovered || selected) && <Edges threshold={18} color="#7fe5ef" linewidth={1.5} />}
    </mesh>
  );
}
function Aircraft({ onSelect, wireframe, simulation }: Omit<ModelProps, "platform">) {
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const root = useRef<THREE.Group>(null);
  const body = useMemo(
    () => [
      { z: -6.6, rx: 0.035, ry: 0.035 },
      { z: -5.9, rx: 0.16, ry: 0.15 },
      { z: -4.8, rx: 0.29, ry: 0.27 },
      { z: -2.8, rx: 0.43, ry: 0.37 },
      { z: 0.8, rx: 0.48, ry: 0.4 },
      { z: 3.6, rx: 0.43, ry: 0.35 },
      { z: 5.3, rx: 0.34, ry: 0.29 },
      { z: 5.9, rx: 0.22, ry: 0.2 },
    ],
    [],
  );
  const fuselage = useLoftGeometry({ sections: body, radialSegments: 24 });
  const wingGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.25, -2.8);
    shape.lineTo(7.15, 0.3);
    shape.lineTo(7.55, 0.8);
    shape.lineTo(6.55, 1.2);
    shape.lineTo(0.35, 0.72);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.055,
      bevelThickness: 0.045,
    });
    geometry.rotateX(Math.PI / 2);
    return geometry;
  }, []);
  const tailGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.2, -1.25);
    shape.lineTo(2.5, 0.15);
    shape.lineTo(2.35, 0.62);
    shape.lineTo(0.2, 0.48);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.025,
      bevelSegments: 2,
    });
    geometry.rotateX(Math.PI / 2);
    return geometry;
  }, []);

  const verticalFinGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, 0.02);
    shape.lineTo(-0.02, 1.38);
    shape.lineTo(0.42, 1.31);
    shape.lineTo(0.18, 0.08);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSize: 0.045,
      bevelThickness: 0.035,
      bevelSegments: 3,
    });
    geometry.rotateY(Math.PI / 2);
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  useEffect(() => {
    return () => {
      wingGeometry.dispose();
      tailGeometry.dispose();
      verticalFinGeometry.dispose();
    };
  }, [wingGeometry, tailGeometry, verticalFinGeometry]);

  useFrame(({ clock }) => {
    if (!root.current) return;
    root.current.position.y = simulation ? Math.sin(clock.elapsedTime * 0.7) * 0.1 : 0;
    root.current.rotation.z = simulation ? Math.sin(clock.elapsedTime * 0.35) * 0.012 : 0;
  });

  return (
    <group ref={root} name="FX-01 conceptual aircraft">
      <mesh
        name="fuselage"
        geometry={fuselage}
        onClick={(event) => { event.stopPropagation(); onSelect("fuselage"); }}
        castShadow
      >
        <meshPhysicalMaterial clearcoat={0.22} clearcoatRoughness={0.3} color={selectedPart === "fuselage" ? "#b2eaf0" : palette.airframe} metalness={0.34} roughness={0.46} emissive={selectedPart === "fuselage" ? "#126b7c" : "#000000"} emissiveIntensity={selectedPart === "fuselage" ? 0.85 : 0} wireframe={wireframe} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          <mesh
            name={side < 0 ? "port wing" : "starboard wing"}
            geometry={wingGeometry}
            onClick={(event) => { event.stopPropagation(); onSelect(side < 0 ? "port wing" : "starboard wing"); }}
            castShadow
          >
            <meshPhysicalMaterial clearcoat={0.22} clearcoatRoughness={0.3} color={selectedPart === (side < 0 ? "port wing" : "starboard wing") ? "#b2eaf0" : palette.airframeDark} metalness={0.34} roughness={0.46} emissive={selectedPart === (side < 0 ? "port wing" : "starboard wing") ? "#126b7c" : "#000000"} emissiveIntensity={selectedPart === (side < 0 ? "port wing" : "starboard wing") ? 0.85 : 0} wireframe={wireframe} />
          </mesh>
          <mesh position={[4.25, 0.02, 0.54]} rotation={[0, 0, -0.08]} castShadow>
            <RoundedBox args={[1.25, 0.08, 0.2]} radius={0.012} smoothness={3} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.edge} metalness={0.65} roughness={0.32} wireframe={wireframe} />
          </mesh>
        </group>
      ))}
      <Part name="pilot seat" position={[0, 0.18, -2.28]} scale={[0.28, 0.48, 0.34]} color="#263a46" onSelect={onSelect} wireframe={wireframe} />
      <mesh position={[0, 0.37, -2.35]} scale={[0.34, 0.19, 1.45]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color={palette.glass} metalness={0.48} roughness={0.14} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          <mesh position={[0.42, 0.42, 4.05]} rotation={[0.04, 0, -0.12]} castShadow>
            <RoundedBox args={[0.13, 1.45, 1.48]} radius={0.012} smoothness={3} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.airframeDark} metalness={0.58} roughness={0.42} wireframe={wireframe} />
          </mesh>
          <mesh position={[0.56, -0.08, 3.1]} rotation={[0, 0, 0.08]} castShadow>
            <cylinderGeometry args={[0.27, 0.32, 0.9, 20]} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.dark} metalness={0.72} roughness={0.3} wireframe={wireframe} />
          </mesh>
          <mesh position={[0.55, -0.08, 3.57]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.23, 0.055, 8, 24]} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.edge} metalness={0.78} roughness={0.28} />
          </mesh>
          <Part name={side < 0 ? "port intake" : "starboard intake"} position={[side * 0.48, -0.19, 0.15]} scale={[0.38, 0.42, 1.25]} color={palette.dark} onSelect={onSelect} wireframe={wireframe} />
          <Part name={side < 0 ? "port pylon" : "starboard pylon"} position={[side * 3.55, -0.16, 1.02]} scale={[0.18, 0.18, 1.2]} color="#354b57" onSelect={onSelect} wireframe={wireframe} />
          <mesh name={side < 0 ? "port external store" : "starboard external store"} position={[side * 3.55, -0.35, 1.2]} rotation={[Math.PI / 2, 0, 0]} castShadow onClick={(event) => { event.stopPropagation(); onSelect(side < 0 ? "port external store" : "starboard external store"); }}>
            <capsuleGeometry args={[0.12, 1.15, 5, 16]} />
            <meshPhysicalMaterial color="#7e9099" metalness={0.7} roughness={0.3} clearcoat={0.2} />
          </mesh>
        </group>
      ))}
      <mesh geometry={tailGeometry} position={[0, 0.04, 4.55]} castShadow>
        <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.airframeDark} metalness={0.58} roughness={0.4} wireframe={wireframe} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          name={side < 0 ? "port vertical stabilizer" : "starboard vertical stabilizer"}
          geometry={verticalFinGeometry}
          position={[side * 0.48, 0.08, 4.18]}
          rotation={[0, 0, side * 0.13]}
          castShadow
          onClick={(event) => {
            event.stopPropagation();
            onSelect(side < 0 ? "port vertical stabilizer" : "starboard vertical stabilizer");
          }}
        >
          <meshPhysicalMaterial color={palette.airframeDark} metalness={0.62} roughness={0.38} clearcoat={0.2} wireframe={wireframe} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.42, -0.03, 5.28]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh name={side < 0 ? "port engine nacelle" : "starboard engine nacelle"}><cylinderGeometry args={[0.28, 0.34, 0.62, 32, 1, true]} /><meshPhysicalMaterial color="#26343b" metalness={0.84} roughness={0.28} clearcoat={0.25} wireframe={wireframe} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.32, 0]}><torusGeometry args={[0.29, 0.055, 10, 32]} /><meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color="#9aabb3" metalness={0.82} roughness={0.25} /></mesh>
          <mesh position={[0, -0.18, 0]}><circleGeometry args={[0.2, 32]} /><meshBasicMaterial color="#f59e0b" transparent opacity={simulation ? 0.72 : 0.24} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.08, -6.58]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.accent} emissive={palette.accent} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function AerialDrone({ onSelect, wireframe, simulation }: Omit<ModelProps, "platform">) {
  const root = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!root.current) return;
    root.current.position.y = simulation ? 1.7 + Math.sin(clock.elapsedTime * 1.35) * 0.12 : 0;
    root.current.rotation.y = simulation ? Math.sin(clock.elapsedTime * 0.22) * 0.08 : 0;
  });
  return (
    <group ref={root} name="UAV-02 quadrotor demonstrator">
      <mesh name="UAV central fuselage" castShadow onClick={(event) => { event.stopPropagation(); onSelect("UAV central fuselage"); }}>
        <capsuleGeometry args={[0.38, 1.35, 8, 24]} />
        <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.airframe} metalness={0.6} roughness={0.34} wireframe={wireframe} />
      </mesh>
      <mesh position={[0, -0.42, -0.32]} castShadow>
        <sphereGeometry args={[0.3, 20, 16]} />
        <meshPhysicalMaterial color={palette.glass} metalness={0.55} roughness={0.15} clearcoat={1} />
      </mesh>
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z], index) => (
        <group key={index} position={[x * 1.42, 0, z * 1.42]} rotation={[0, Math.PI / 4, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.075, 0.11, 2.05, 16]} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.dark} metalness={0.72} roughness={0.3} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 0.13, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.28, 0.2, 24]} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.airframeDark} metalness={0.7} roughness={0.3} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.035, 32]} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.edge} metalness={0.72} roughness={0.28} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 0.29, 0]} rotation={[0, index * 0.7, 0]}>
            <RoundedBox args={[0.82, 0.025, 0.055]} radius={0.012} smoothness={3} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.accent} metalness={0.5} roughness={0.3} wireframe={wireframe} />
          </mesh>
        </group>
      ))}
      <Part name="gimbal optical sensor" position={[0, -0.58, -0.25]} scale={[0.42, 0.34, 0.42]} color={palette.dark} onSelect={onSelect} wireframe={wireframe} />
    </group>
  );
}

function Vessel({ onSelect, wireframe, simulation, usv }: Omit<ModelProps, "platform"> & { usv: boolean }) {
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const root = useRef<THREE.Group>(null);
  const hullGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -10);
    shape.lineTo(1.25, -7.5);
    shape.lineTo(1.85, -3.5);
    shape.lineTo(2.05, 4.8);
    shape.lineTo(1.35, 9.1);
    shape.lineTo(-1.35, 9.1);
    shape.lineTo(-2.05, 4.8);
    shape.lineTo(-1.85, -3.5);
    shape.lineTo(-1.25, -7.5);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 1.05,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.18,
      bevelThickness: 0.16,
    });
    geometry.rotateX(Math.PI / 2);
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => hullGeometry.dispose(), [hullGeometry]);
  const lengthScale = usv ? 0.62 : 1;
  useFrame(({ clock }) => {
    if (!root.current) return;
    root.current.position.y = simulation ? Math.sin(clock.elapsedTime * 0.8) * 0.075 : 0;
    root.current.rotation.z = simulation ? Math.sin(clock.elapsedTime * 0.38) * 0.009 : 0;
  });
  return (
    <group ref={root} scale={[lengthScale, usv ? 0.72 : 1, lengthScale]} name={usv ? "USV-03 surface craft" : "NV-01 maritime vessel"}>
      <mesh
        name={usv ? "USV hull" : "ship hull"}
        geometry={hullGeometry}
        position={[0, -0.48, 0]}
        castShadow
        receiveShadow
        onClick={(event) => { event.stopPropagation(); onSelect(usv ? "USV hull" : "ship hull"); }}
      >
        <meshPhysicalMaterial clearcoat={0.22} clearcoatRoughness={0.3} color={selectedPart === (usv ? "USV hull" : "ship hull") ? "#b2eaf0" : palette.hull} metalness={0.34} roughness={0.46} emissive={selectedPart === (usv ? "USV hull" : "ship hull") ? "#126b7c" : "#000000"} emissiveIntensity={selectedPart === (usv ? "USV hull" : "ship hull") ? 0.85 : 0} wireframe={wireframe} />
      </mesh>
      <Part name="main deck" position={[0, 0.02, 0]} scale={[usv ? 2.7 : 3.8, 0.18, 17]} color={palette.deck} onSelect={onSelect} wireframe={wireframe} />
      <Part name="bow deck" position={[0, 0.11, -7.1]} scale={[2.3, 0.12, 2.9]} color="#9aa8aa" onSelect={onSelect} wireframe={wireframe} />
      {!usv && <group name="VLS_Array" onClick={(event) => { event.stopPropagation(); onSelect("VLS_Array"); }}>
        {Array.from({ length: 16 }, (_, index) => {
          const row = Math.floor(index / 8);
          const column = index % 8;
          return <group key={index} position={[(column - 3.5) * 0.34, 0.25, -7.4 + row * 0.62]}>
            <mesh><cylinderGeometry args={[0.125, 0.14, 0.16, 16]} /><meshPhysicalMaterial color="#263d49" metalness={0.78} roughness={0.3} /></mesh>
            <mesh position={[0, 0.085, 0]}><torusGeometry args={[0.105, 0.018, 6, 18]} /><meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color="#91a8b1" metalness={0.82} roughness={0.24} /></mesh>
          </group>;
        })}
      </group>}
      {!usv && <group name="Deck_Gun" position={[0, 0.34, -9.05]} onClick={(event) => { event.stopPropagation(); onSelect("Deck_Gun"); }}>
        <mesh><cylinderGeometry args={[0.55, 0.62, 0.32, 32]} /><meshPhysicalMaterial color="#506674" metalness={0.72} roughness={0.34} /></mesh>
        <mesh position={[0, 0.24, 0.42]} rotation={[Math.PI / 2.5, 0, 0]}><cylinderGeometry args={[0.105, 0.14, 1.45, 20]} /><meshPhysicalMaterial color="#83949b" metalness={0.78} roughness={0.3} /></mesh>
      </group>}
      {usv ? (
        <>
          <Part name="autonomy module" position={[0, 0.72, -0.9]} scale={[1.7, 1.15, 2.5]} color={palette.airframeDark} onSelect={onSelect} wireframe={wireframe} />
          <Part name="sensor mast" position={[0, 1.75, -1.1]} scale={[0.12, 1.55, 0.12]} color={palette.edge} onSelect={onSelect} wireframe={wireframe} />
          <mesh position={[0, 2.58, -1.1]}>
            <sphereGeometry args={[0.34, 20, 16]} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.accent} metalness={0.55} roughness={0.3} wireframe={wireframe} />
          </mesh>
        </>
      ) : (
        <>
          <Part name="command bridge" position={[0, 1.15, -2.6]} scale={[2.45, 1.95, 3.55]} color="#84979e" onSelect={onSelect} wireframe={wireframe} />
          <Part name="bridge glazing" position={[0, 1.95, -4.42]} scale={[2.05, 0.46, 0.08]} color={palette.glass} onSelect={onSelect} wireframe={wireframe} />
          {[-1, 1].map((side) => (
            <group key={side}>
              {[-3.8, -3.1, -2.4, -1.7].map((z) => (
                <mesh key={z} position={[side * 1.235, 1.25, z]}>
                  <RoundedBox args={[0.035, 0.24, 0.32]} radius={0.012} smoothness={3} />
                  <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color="#183747" metalness={0.5} roughness={0.2} />
                </mesh>
              ))}
            </group>
          ))}
          <Part name="aft hangar" position={[0, 0.83, 5.1]} scale={[2.75, 1.35, 3.15]} color="#71868f" onSelect={onSelect} wireframe={wireframe} />
          <group name="Flight_Deck_Markings" position={[0, 0.94, 7.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.12, 1.2, 64]} /><meshBasicMaterial color="#d6e3e7" /></mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.08, 0.13, 32]} /><meshBasicMaterial color="#f59e0b" /></mesh>
          </group>
          {[-1, 1].map((side) => <group key={side} name={side < 0 ? "Port_RHIB" : "Starboard_RHIB"} position={[side * 1.72, 0.46, 2.2]}>
            <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.24, 1.15, 5, 12]} /><meshPhysicalMaterial color="#344c59" metalness={0.35} roughness={0.48} /></mesh>
            <mesh position={[0, 0.22, 0]}><RoundedBox args={[0.42, 0.28, 0.62]} radius={0.08} smoothness={3} /><meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color="#8499a2" metalness={0.45} roughness={0.4} /></mesh>
          </group>)}
          <Part name="sensor mast" position={[0, 2.8, -2.35]} scale={[0.16, 2.2, 0.16]} color={palette.edge} onSelect={onSelect} wireframe={wireframe} />
          <mesh position={[0, 4.05, -2.35]}>
            <RoundedBox args={[1.05, 0.22, 0.72]} radius={0.012} smoothness={3} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.accent} metalness={0.55} roughness={0.32} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 1.65, 5.1]}>
            <RoundedBox args={[2.9, 0.06, 3.3]} radius={0.012} smoothness={3} />
            <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color="#273e49" metalness={0.4} roughness={0.5} wireframe={wireframe} />
          </mesh>
        </>
      )}
      {[-1, 1].map((side) => (
        <group key={side}>
          {[-6, -3, 0, 3, 6].map((z) => (
            <mesh key={z} position={[side * (usv ? 1.35 : 1.92), 0.25, z]}>
              <cylinderGeometry args={[0.035, 0.035, 0.52, 8]} />
              <meshPhysicalMaterial clearcoat={0.28} clearcoatRoughness={0.42} color={palette.edge} metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function PlatformModel(props: ModelProps) {
  if (["gripen-e", "f35a", "mq9b", "quad-uav", "frigate", "patrol-vessel"].includes(props.platform)) {
    return <ReferencePlatformModel {...props} id={props.platform as ReferencePlatformId} />;
  }
  if (props.platform === "uav") return <AerialDrone {...props} />;
  if (props.platform === "vessel" || props.platform === "usv") {
    return <Vessel {...props} usv={props.platform === "usv"} />;
  }
  return <Aircraft {...props} />;
}
