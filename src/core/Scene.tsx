import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid, Html, Line, OrbitControls, GizmoHelper, GizmoViewport } from "@react-three/drei";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { SSAOPass } from "three/examples/jsm/postprocessing/SSAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { VignetteShader } from "three/examples/jsm/shaders/VignetteShader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as THREE from "three";
import { PlatformModel } from "../models/generators/PlatformModels";
import type { SensorDefinition } from "../domain/platforms/contracts";
import { buildSensorFovGeometry } from "../visualization/sensors/sensorFovGeometry";
import { validateSensorFov } from "../data/validation/platformValidation";
import { useScientificFieldStore } from "../store/scientificFieldStore";
import { createScientificFieldColorAttribute, getScalarRange, scalarValues } from "../visualization/scientific/scientificFieldColors";
import { scientificMeshGeometrySha256 } from "../visualization/scientific/scientificMeshFingerprint";
import { getWorkspacePlatformDefinition } from "../domain/platforms/workspaceAdapter";
import { useLayerStore } from "../store/layerStore";
import { useWorkspaceStore, type Platform, type View } from "../store/workspaceStore";
import { computeStructuralBounds, getPlatformBounds } from "./platformGeometry";

const distances: Record<Platform, number> = { aircraft: 18, uav: 9, vessel: 34, usv: 24, "gripen-e": 18, f35a: 18, mq9b: 22, "quad-uav": 9, frigate: 34, "patrol-vessel": 28 };

function Sky({ maritime, night }: { maritime: boolean; night: boolean }) {
  const geometry = useMemo(() => {
    const sphere = new THREE.SphereGeometry(260, 48, 32);
    const positions = sphere.attributes.position;
    const colors = new Float32Array(positions.count * 3);
    const zenith = new THREE.Color(night ? "#06101b" : maritime ? "#173a4d" : "#31546c");
    const horizon = new THREE.Color(night ? "#142a39" : maritime ? "#7a9eaa" : "#9bb3bd");
    const ground = new THREE.Color(night ? "#0a1722" : maritime ? "#315766" : "#3d5360");
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      const h = positions.getY(i) / 260;
      if (h < -0.04) color.copy(ground).lerp(horizon, THREE.MathUtils.clamp((h + 1) / 0.96, 0, 1));
      else color.copy(horizon).lerp(zenith, THREE.MathUtils.clamp((h + 0.04) / 0.95, 0, 1));
      colors.set([color.r, color.g, color.b], i * 3);
    }
    sphere.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return sphere;
  }, [maritime, night]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} scale={[-1, 1, 1]} renderOrder={-10}><meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} /></mesh>;
}

function StudioBackdrop() {
  const geometry = useMemo(() => {
    const sphere = new THREE.SphereGeometry(260, 48, 32);
    const positions = sphere.attributes.position;
    const colors = new Float32Array(positions.count * 3);
    const zenith = new THREE.Color("#050b14");
    const horizon = new THREE.Color("#142b3a");
    const vignette = new THREE.Color("#08121e");
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      const direction = new THREE.Vector3().fromBufferAttribute(positions, i).normalize();
      const horizonMix = Math.pow(1 - Math.abs(direction.y), 2.2);
      const edgeShade = THREE.MathUtils.smoothstep(Math.abs(direction.x), 0.35, 1) * 0.22;
      color.copy(zenith).lerp(horizon, horizonMix).lerp(vignette, edgeShade);
      colors.set([color.r, color.g, color.b], i * 3);
    }
    sphere.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return sphere;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} scale={[-1, 1, 1]} renderOrder={-10}><meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} /></mesh>;
}

function CloudDeck() {
  return <group name="atmospheric-cloud-layer">
    <mesh position={[-42, -16, -72]} scale={[42, 4.2, 17]}><sphereGeometry args={[1, 28, 14]} /><meshBasicMaterial color="#b9d2dc" transparent opacity={.045} depthWrite={false} fog={false} /></mesh>
    <mesh position={[18, -19, -88]} scale={[54, 4.8, 20]}><sphereGeometry args={[1, 28, 14]} /><meshBasicMaterial color="#d2e1e5" transparent opacity={.035} depthWrite={false} fog={false} /></mesh>
    <mesh position={[72, -17, -54]} scale={[32, 3.5, 15]}><sphereGeometry args={[1, 24, 12]} /><meshBasicMaterial color="#b9d2dc" transparent opacity={.04} depthWrite={false} fog={false} /></mesh>
  </group>;
}

function Ocean({ night, compact }: { night: boolean; compact: boolean }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uNight: { value: night ? 1 : 0 } },
    vertexShader: `uniform float uTime; varying vec2 vUv; varying float vWave; void main(){vUv=uv;vec3 p=position;float a=sin(p.x*.075+uTime*.72)*.15;float b=cos(p.y*.11-uTime*.48)*.09;float c=sin((p.x+p.y)*.045+uTime*.34)*.055;p.z+=a+b+c;vWave=a+b+c;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float uNight; varying vec2 vUv; varying float vWave; void main(){vec3 deep=mix(vec3(.018,.105,.145),vec3(.008,.035,.065),uNight);vec3 crest=mix(vec3(.055,.24,.29),vec3(.025,.12,.17),uNight);float glint=smoothstep(.035,.18,vWave)*.22;float bands=.025*sin(vUv.x*210.+vUv.y*85.);gl_FragColor=vec4(mix(deep,crest,.25+glint+bands),1.);}`,
  }), [night]);
  useFrame(({ clock }) => { if (!compact) material.uniforms.uTime.value = clock.elapsedTime; });
  useEffect(() => () => material.dispose(), [material]);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.45, 0]} receiveShadow><planeGeometry args={[230, 230, compact ? 32 : 96, compact ? 32 : 96]} /><primitive object={material} attach="material" /></mesh>;
}

function Wake({ active, compact }: { active: boolean; compact: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -8); shape.quadraticCurveTo(-1.4, -4, -2.2, 0);
    shape.quadraticCurveTo(-1.05, 3.5, 0, 7);
    shape.quadraticCurveTo(1.05, 3.5, 2.2, 0);
    shape.quadraticCurveTo(1.4, -4, 0, -8);
    return new THREE.ShapeGeometry(shape, 24);
  }, []);
  useFrame(({ clock }) => {
    if (!mesh.current || !active || compact) return;
    mesh.current.scale.x = 1.05 + Math.sin(clock.elapsedTime * 1.4) * .035;
    const material = mesh.current.material as THREE.MeshBasicMaterial;
    material.opacity = .22 + Math.sin(clock.elapsedTime * 2) * .035;
  });
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh ref={mesh} geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.36, 8]} renderOrder={2}>
    <meshBasicMaterial color="#a8e3e8" transparent opacity={.12} depthWrite={false} />
  </mesh>;
}

function Lighting({ night, compact }: { night: boolean; compact: boolean }) {
  return <>
    {/* Key light — primary directional with controlled soft shadows */}
    <directionalLight
      position={[14, 22, -12]}
      intensity={night ? 1.35 : 2.15}
      color="#e8f2f7"
      castShadow={!compact}
      shadow-mapSize={compact ? [512, 512] : [2048, 2048]}
      shadow-camera-near={2}
      shadow-camera-far={80}
      shadow-camera-left={-22}
      shadow-camera-right={22}
      shadow-camera-top={22}
      shadow-camera-bottom={-22}
      shadow-bias={-0.00015}
      shadow-normalBias={0.02}
    />
    {/* Fill light — cooler, lower intensity for soft fill */}
    <directionalLight position={[-16, 10, 14]} intensity={night ? 0.4 : 0.62} color="#7ec8d8" />
    {/* Rim / back light for silhouette separation */}
    <directionalLight position={[4, 6, 18]} intensity={night ? 0.28 : 0.48} color="#a8d4e0" />
    {/* Ambient + hemisphere for base illumination */}
    <ambientLight intensity={night ? 0.14 : 0.24} />
    <hemisphereLight args={[night ? "#6a9aab" : "#c5dde8", night ? "#0c1822" : "#1a2e3a", night ? 0.34 : 0.5]} />
    {/* Subtle warm accent for material response */}
    <pointLight position={[8, 3, 6]} intensity={night ? 0.14 : 0.22} color="#d4a06a" distance={40} decay={2} />
  </>;
}

function StudioIBL({ enabled }: { enabled: boolean }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    if (!enabled) return;
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, .04);
    const previous = scene.environment;
    scene.environment = target.texture;
    scene.environmentIntensity = .72;
    return () => { scene.environment = previous; target.dispose(); pmrem.dispose(); };
  }, [gl, scene, enabled]);
  return null;
}

function CameraRig() {
  const { camera, scene } = useThree();
  const controls = useRef<any>(null);
  const view = useWorkspaceStore((s) => s.view);
  const platform = useWorkspaceStore((s) => s.platform);
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const destination = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const transitioning = useRef(true);
  const distance = distances[platform];
  useEffect(() => {
    transitioning.current = true;
    const assembly = scene.getObjectByName("platform-assembly");
    const bounds = assembly ? computeStructuralBounds(assembly) : null;
    const center = bounds?.getCenter(new THREE.Vector3()) ?? new THREE.Vector3(0, 0, 0);
    const size = bounds?.getSize(new THREE.Vector3()) ?? new THREE.Vector3(0, 0, 0);
    const fitDistance = Math.max(distance, size.length() * 1.35);
    if (view === "focus" && selectedPart) {
      const selectedObject = scene.getObjectByName(selectedPart);
      if (selectedObject) {
        const focus = new THREE.Vector3();
        selectedObject.getWorldPosition(focus);
        targetLook.current.copy(focus);
        destination.current.copy(focus).add(new THREE.Vector3(fitDistance * .72, fitDistance * .48, -fitDistance * .72));
        return;
      }
    }
    targetLook.current.copy(center);
    const positions: Record<Exclude<View, "focus">, [number, number, number]> = {
      iso: [fitDistance, fitDistance * .72, -fitDistance], top: [0, fitDistance * 2.1, .001],
      bottom: [0, -fitDistance * 2.1, .001], front: [0, center.y, -fitDistance * 1.7],
      back: [0, center.y, fitDistance * 1.7], left: [-fitDistance * 1.7, center.y, 0], right: [fitDistance * 1.7, center.y, 0],
    };
    const [x, y, z] = view === "focus" ? positions.iso : positions[view];
    destination.current.set(x + center.x, y + (view === "iso" || view === "top" || view === "bottom" ? center.y : 0), z + center.z);
  }, [view, distance, selectedPart, scene]);
  useFrame(() => {
    if (transitioning.current) camera.position.lerp(destination.current, .075);
    if (controls.current) {
      if (transitioning.current) {
        controls.current.target.lerp(targetLook.current, .075);
        if (controls.current.target.distanceToSquared(targetLook.current) < .002 && camera.position.distanceToSquared(destination.current) < .02) transitioning.current = false;
      }
      controls.current.update();
    }
  });
  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={.075} rotateSpeed={.72} zoomSpeed={.85} panSpeed={.65} minDistance={4} maxDistance={110} />;
}

function SensorSweep({ maritime }: { maritime: boolean }) {
  const sweep = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (sweep.current) sweep.current.rotation.y = clock.elapsedTime * .55; });
  return <group name="sensor-visualization">
    <mesh position={[0, 1.7, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[maritime ? 7 : 9, maritime ? 10 : 13, 48, 1, true]} /><meshBasicMaterial color="#22d3ee" transparent opacity={.075} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    <group ref={sweep} position={[0, 2.2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[maritime ? 8 : 10, .018, 6, 96]} /><meshBasicMaterial color="#22d3ee" transparent opacity={.6} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[maritime ? 8 : 10, 48, 0, Math.PI / 5]} /><meshBasicMaterial color="#22d3ee" transparent opacity={.13} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    </group>
  </group>;
}

function EngineeringOverlays({ maritime, platform }: { maritime: boolean; platform: Platform }) {
  const overlays = useWorkspaceStore((s) => s.overlays);
  const exploded = useWorkspaceStore((s) => s.exploded);
  const { scene, size } = useThree();
  const compact = size.width <= 560;
  const [dimensions, setDimensions] = useState<{ span: number; height: number; length: number; center: THREE.Vector3; baseY: number } | null>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const assembly = scene.getObjectByName("platform-assembly");
      if (!assembly) return;
      const bounds = getPlatformBounds(assembly, platform);
      if (!bounds) {
        setDimensions(null);
        return;
      }
      setDimensions({
        span: bounds.span,
        height: bounds.height,
        length: bounds.length,
        center: bounds.center,
        baseY: bounds.box.min.y - .35,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [scene, platform]);
  const span = dimensions?.span ?? 0;
  const length = dimensions?.length ?? 0;
  const primaryLabel = maritime ? `APPROX. BEAM ${span.toFixed(1)} m · ILLUSTRATIVE` : ["uav", "mq9b", "quad-uav"].includes(platform) ? `APPROX. SPAN ${span.toFixed(1)} m · ILLUSTRATIVE` : `APPROX. WINGSPAN ${span.toFixed(1)} m · ILLUSTRATIVE`;
  const lengthLabel = `APPROX. LENGTH ${length.toFixed(1)} m · ILLUSTRATIVE`;
  const heightLabel = dimensions ? `APPROX. HEIGHT ${dimensions.height.toFixed(1)} m · ILLUSTRATIVE` : "";
  return <group name="engineering-overlays">
    {overlays.thrustVector && !maritime && <group><Line points={[[0, -.1, 5.7], [0, -.1, 10.2]]} color="#22d3ee" lineWidth={2} /><Html position={[0, .2, 10.5]} center distanceFactor={18}><span className="scene-callout">THRUST VECTOR · ILLUSTRATIVE</span></Html></group>}
    {(overlays.sensorCone || overlays.radar) && <SensorSweep maritime={maritime} />}
    {overlays.dimensions && !compact && dimensions && <group>
      <Line points={[[dimensions.center.x - span / 2, dimensions.baseY, dimensions.center.z - length / 2], [dimensions.center.x + span / 2, dimensions.baseY, dimensions.center.z - length / 2]]} color="#22d3ee" lineWidth={1} dashed dashSize={.22} gapSize={.12} />
      <Line points={[[dimensions.center.x + span / 2 + .6, dimensions.baseY, dimensions.center.z - length / 2], [dimensions.center.x + span / 2 + .6, dimensions.baseY, dimensions.center.z + length / 2]]} color="#22d3ee" lineWidth={1} dashed dashSize={.22} gapSize={.12} />
      <Html position={[dimensions.center.x, dimensions.baseY + .2, dimensions.center.z - length / 2 - .7]} center distanceFactor={Math.max(14, span * 1.4)}><span className="scene-callout">{primaryLabel}</span></Html>
      <Html position={[dimensions.center.x + span / 2 + 1, dimensions.baseY + .2, dimensions.center.z]} center distanceFactor={Math.max(14, span * 1.4)}><span className="scene-callout">{lengthLabel}</span></Html>
      <Line points={[[dimensions.center.x + span / 2 + 1.15, dimensions.baseY, dimensions.center.z + length / 2 + .65], [dimensions.center.x + span / 2 + 1.15, dimensions.baseY + dimensions.height, dimensions.center.z + length / 2 + .65]]} color="#22d3ee" lineWidth={1} dashed dashSize={.22} gapSize={.12} />
      <Html position={[dimensions.center.x + span / 2 + 1.45, dimensions.center.y, dimensions.center.z + length / 2 + .65]} center distanceFactor={Math.max(14, span * 1.4)}><span className="scene-callout">{heightLabel}</span></Html>
    </group>}
    {overlays.exploded && exploded > 0 && <Html position={[0, 4 + exploded * .035, 0]} center distanceFactor={20}><span className="scene-callout">ASSEMBLY SEPARATION · {exploded}%</span></Html>}
    {overlays.crossSection && <mesh rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[30, 30]} /><meshBasicMaterial color="#22d3ee" transparent opacity={.08} side={THREE.DoubleSide} /></mesh>}
  </group>;
}

function PostProcessing() {
  const { gl, scene, camera, size } = useThree();
  const compact = size.width <= 640;
  const composer = useMemo(() => {
    const fx = new EffectComposer(gl);
    fx.addPass(new RenderPass(scene, camera));
    if (!compact) {
      const ao = new SSAOPass(scene, camera, size.width, size.height);
      ao.kernelRadius = 7; ao.minDistance = .002; ao.maxDistance = .12;
      fx.addPass(ao);
    }
    fx.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), .12, .42, .92));
    const vignette = new ShaderPass(VignetteShader);
    vignette.uniforms.darkness.value = .72; vignette.uniforms.offset.value = 1.12;
    fx.addPass(vignette);
    fx.addPass(new OutputPass());
    return fx;
  }, [gl, scene, camera, compact, size.width, size.height]);
  useEffect(() => { composer.setSize(size.width, size.height); composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.15 : 1.5)); }, [composer, size]);
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame((_, delta) => composer.render(delta), 1);
  return null;
}

function SensorFovVolume({ sensor }: { sensor: SensorDefinition }) {
  const geometry = useMemo(() => buildSensorFovGeometry(sensor), [sensor]);
  useEffect(() => () => geometry?.dispose(), [geometry]);
  if (!geometry) return null;
  return <>
    <mesh geometry={geometry} renderOrder={3}>
      <meshBasicMaterial color="#22d3ee" transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    <Html position={[0, 0.2, -1]} center distanceFactor={16} style={{ pointerEvents: "none" }}>
      <span className="scene-callout">FOV · {sensor.provenance.origin.toUpperCase()}</span>
    </Html>
  </>;
}

function ScientificFieldOverlay() {
  const dataset = useScientificFieldStore((state) => state.dataset);
  const displayRange = useScientificFieldStore((state) => state.displayRange);
  const geometryEnabled = useLayerStore((state) => state.enabled.geometry);
  const { scene } = useThree();
  const platform = useWorkspaceStore((state) => state.platform);
  const values = useMemo(() => dataset ? scalarValues(dataset) : [], [dataset]);
  const autoRange = useMemo(() => getScalarRange(values), [values]);
  const effectiveRange = displayRange ?? autoRange;
  useEffect(() => {
    if (!dataset || dataset.association !== "vertex" || !dataset.meshGeometrySha256 || !geometryEnabled) return;
    const expectedMeshGeometrySha256 = dataset.meshGeometrySha256;
    let cancelled = false;
    const overlays: THREE.Mesh[] = [];
    const disposeOverlays = () => {
      overlays.forEach((overlay) => {
        overlay.parent?.remove(overlay);
        overlay.geometry.dispose();
        const material = overlay.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material.dispose();
      });
      overlays.length = 0;
    };
    const bindWhenGeometryMatches = async () => {
      const matches: THREE.Mesh[] = [];
      const assembly = scene.getObjectByName("platform-assembly");
      assembly?.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.isMesh && mesh.name === dataset.meshId && mesh.geometry?.getAttribute("position")?.count === dataset.entityCount) matches.push(mesh);
      });
      if (matches.length !== 1) return;
      const target = matches[0];
      const position = target.geometry.getAttribute("position");
      const positions: number[] = [];
      for (let i = 0; i < position.count; i++) positions.push(position.getX(i), position.getY(i), position.getZ(i));
      const index = target.geometry.getIndex();
      const indices = index ? Array.from(index.array as ArrayLike<number>) : null;
      const fingerprint = await scientificMeshGeometrySha256(positions, indices);
      if (cancelled || fingerprint.toLowerCase() !== expectedMeshGeometrySha256.toLowerCase()) return;
      const geometry = target.geometry.clone();
      geometry.setAttribute("color", createScientificFieldColorAttribute(values, effectiveRange));
      const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const overlay = new THREE.Mesh(geometry, material);
      overlay.name = "scientific-field-overlay";
      overlay.renderOrder = 5;
      overlay.frustumCulled = false;
      target.add(overlay);
      overlays.push(overlay);
    };
    void bindWhenGeometryMatches().catch(() => undefined);
    return () => { cancelled = true; disposeOverlays(); };
  }, [dataset, scene, platform, geometryEnabled, values, effectiveRange]);
  if (!dataset || dataset.association !== "vertex" || !geometryEnabled) return null;
  return <Html position={[0, 5.8, 0]} center distanceFactor={22} style={{ pointerEvents: "none" }}>
    <div className="scene-callout">
      <strong>{dataset.fieldName.toUpperCase()} · {dataset.unit}</strong><br />
      {dataset.valueType === "vector3" ? "VECTOR MAGNITUDE" : "SCALAR FIELD"} · {dataset.provenance.origin.toUpperCase()}<br />
      RANGE: {effectiveRange.min.toPrecision(4)} — {effectiveRange.max.toPrecision(4)} {dataset.unit}<br />
      MESH: {dataset.meshId} · VERTEX ASSOCIATION
      <div style={{ width: 180, height: 7, marginTop: 5, background: "linear-gradient(90deg, #293bda, #1cc6a1, #e9d34b, #d93434)" }} />
    </div>
  </Html>;
}

function World({ onSelect }: { onSelect: (name: string) => void }) {
  const platform = useWorkspaceStore((s) => s.platform);
  const domain = useWorkspaceStore((s) => s.domain);
  const viewMode = useWorkspaceStore((s) => s.viewMode);
  const simulation = useWorkspaceStore((s) => s.simulation);
  const night = useWorkspaceStore((s) => s.night);
  const overlays = useWorkspaceStore((s) => s.overlays);
  const exploded = useWorkspaceStore((s) => s.exploded);
  const hiddenParts = useWorkspaceStore((s) => s.hiddenParts);
  const soloPart = useWorkspaceStore((s) => s.soloPart);
  const layers = useLayerStore((s) => s.enabled);
  const scientificField = useScientificFieldStore((s) => s.dataset);
  const maritime = domain === "maritime";
  const definition = getWorkspacePlatformDefinition(platform);
  const { scene, size } = useThree();
  const compact = size.width <= 640;
  useEffect(() => {
    const assembly = scene.getObjectByName("platform-assembly");
    assembly?.traverse((object) => {
      if (!(object as THREE.Mesh).isMesh) return;
      const mesh = object as THREE.Mesh;
      if (!mesh.userData.explodeBase) mesh.userData.explodeBase = mesh.position.clone();
      const base = mesh.userData.explodeBase as THREE.Vector3;
      const direction = base.clone();
      if (direction.lengthSq() < 0.01) direction.set(0, 1, 0);
      direction.normalize();
      mesh.position.copy(base).addScaledVector(direction, (overlays.exploded ? exploded : 0) * 0.012);
    });
  }, [scene, platform, exploded, overlays.exploded, layers.geometry]);
  useEffect(() => {
    const assembly = scene.getObjectByName("platform-assembly");
    if (!assembly) return;
    const selectedObject = soloPart ? assembly.getObjectByName(soloPart) : null;
    const visibleSet = new Set<THREE.Object3D>();
    if (selectedObject) {
      selectedObject.traverse((object) => visibleSet.add(object));
      let parent: THREE.Object3D | null = selectedObject;
      while (parent) { visibleSet.add(parent); if (parent === assembly) break; parent = parent.parent; }
    }
    assembly.traverse((object) => {
      object.visible = soloPart && selectedObject
        ? visibleSet.has(object)
        : !object.name || !hiddenParts.includes(object.name);
    });
  }, [scene, platform, hiddenParts, soloPart, layers.geometry]);
  useEffect(() => {
    const assembly = scene.getObjectByName("platform-assembly");
    const plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
    assembly?.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => { material.clippingPlanes = overlays.crossSection ? [plane] : null; material.clipShadows = overlays.crossSection; material.needsUpdate = true; });
    });
  }, [scene, platform, overlays.crossSection, layers.geometry]);
  useEffect(() => {
    const assembly = scene.getObjectByName("platform-assembly");
    assembly?.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        const mat = material as THREE.Material & { color?: THREE.Color; wireframe?: boolean; metalness?: number; roughness?: number };
        if (!mat.userData.aeroBase) mat.userData.aeroBase = { color: mat.color?.getHex(), wireframe: mat.wireframe, transparent: mat.transparent, opacity: mat.opacity, depthWrite: mat.depthWrite, metalness: mat.metalness, roughness: mat.roughness };
        const base = mat.userData.aeroBase;
        if (viewMode === "xray") { if (mat.color) mat.color.set("#63d7e8"); mat.wireframe = false; mat.transparent = true; mat.opacity = .27; mat.depthWrite = false; if (mat.metalness !== undefined) mat.metalness = .18; }
        else if (viewMode === "blueprint" || viewMode === "wireframe") { if (mat.color) mat.color.set(viewMode === "blueprint" ? "#22d3ee" : base.color ?? "#8aa0aa"); mat.wireframe = true; mat.transparent = false; mat.opacity = 1; mat.depthWrite = true; }
        else { if (mat.color && base.color !== undefined) mat.color.setHex(base.color); mat.wireframe = base.wireframe; mat.transparent = base.transparent; mat.opacity = base.opacity; mat.depthWrite = base.depthWrite; if (mat.metalness !== undefined && base.metalness !== undefined) mat.metalness = base.metalness; if (mat.roughness !== undefined && base.roughness !== undefined) mat.roughness = base.roughness; }
        mat.needsUpdate = true;
      });
    });
  }, [scene, viewMode, platform, layers.geometry]);
  useEffect(() => { scene.fog = new THREE.Fog(night ? "#08131d" : maritime ? "#173440" : "#101e2a", maritime ? 30 : 42, maritime ? 150 : 190); return () => { scene.fog = null; }; }, [scene, night, maritime]);
  return <>
    <color attach="background" args={[night ? "#06101a" : maritime ? "#102b39" : "#0b1420"]} />
    {domain === "model" ? <StudioBackdrop /> : <Sky maritime={maritime} night={night} />}{domain === "aerial" && !compact && <CloudDeck />}<StudioIBL enabled={!compact} /><Lighting night={night} compact={compact} />
    {layers["domain-context"] && (maritime
      ? <><Ocean night={night} compact={compact} /><Wake active={simulation} compact={compact} /></>
      : domain === "aerial" ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]} receiveShadow><planeGeometry args={[180, 180]} /><meshStandardMaterial color="#0a1620" metalness={.22} roughness={.82} /></mesh> : null)}
    {layers["domain-context"] && overlays.grid && <Grid position={[0, maritime ? -1.39 : -1.62, 0]} args={[36, 36]} cellSize={maritime ? 2 : 1} cellThickness={.3} cellColor="#244657" sectionSize={5} sectionThickness={.7} sectionColor="#36758a" fadeDistance={34} fadeStrength={1.8} infiniteGrid={false} />}
    {layers.geometry && <group name="platform-assembly"><PlatformModel platform={platform} onSelect={onSelect} wireframe={viewMode === "wireframe" || viewMode === "blueprint"} simulation={simulation && layers["dynamic-state"]} /></group>}
    {layers.physics && scientificField && <ScientificFieldOverlay />}
    {layers.sensors && definition?.sensors.map((sensor) => <group key={sensor.id} position={sensor.position}>
      <mesh name={sensor.id} onClick={(event) => { event.stopPropagation(); onSelect(sensor.id); }}><sphereGeometry args={[.13, 16, 12]} /><meshPhysicalMaterial color="#22d3ee" emissive="#0b8297" emissiveIntensity={1.3} metalness={.4} roughness={.2} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.24, .014, 6, 28]} /><meshBasicMaterial color="#22d3ee" transparent opacity={.75} /></mesh>
      {validateSensorFov(sensor.fov) && <SensorFovVolume sensor={sensor} />}
    </group>)}
    {layers.explainability && definition && <Html position={[0, 5.2, 0]} center distanceFactor={20} style={{ pointerEvents: "none" }}>
      <div className="scene-callout" role="note" aria-label="Platform explainability and provenance">
        <strong>{definition.id} · MODEL BASIS</strong><br />
        FIDELITY: {String(definition.metadata.fidelity ?? "UNSPECIFIED").replace(/-/g, " ").toUpperCase()}<br />
        FORMAT: {definition.model.format.toUpperCase()} · FRAME: {definition.model.coordinateSystem}<br />
        ORIGIN: {definition.provenance.origin.toUpperCase()} · SCHEMA: {definition.provenance.schemaVersion}<br />
        SENSORS: {definition.sensors.length} · FOV DEFINITIONS: {definition.sensors.filter((sensor) => sensor.fov !== undefined).length}<br />
        {definition.provenance.description ?? "No additional provenance description supplied."}
      </div>
    </Html>}
    {Object.values(overlays).some(Boolean) && <EngineeringOverlays maritime={maritime} platform={platform} />}
    <CameraRig /><GizmoHelper alignment="top-right" margin={[72, 72]}><GizmoViewport axisColors={["#ef6b68", "#68c99a", "#65bde0"]} labelColor="#dcebf0" /></GizmoHelper>
  </>;
}

function RenderPerformanceMonitor() {
  const averageFps = useRef(0);
  const elapsedSincePublish = useRef(0);

  useFrame((_, delta) => {
    if (!Number.isFinite(delta) || delta <= 0) return;
    const instantaneous = Math.min(240, 1 / delta);
    averageFps.current = averageFps.current === 0
      ? instantaneous
      : averageFps.current + 0.16 * (instantaneous - averageFps.current);
    elapsedSincePublish.current += delta;

    if (elapsedSincePublish.current >= 0.5) {
      window.dispatchEvent(new CustomEvent("aerovyra:render-fps", {
        detail: Math.round(averageFps.current),
      }));
      elapsedSincePublish.current = 0;
    }
  });

  return null;
}

export default function Scene({ onSelect }: { onSelect: (name: string) => void }) {
  const cameraMode = useWorkspaceStore((s) => s.camera);
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <Canvas orthographic={cameraMode === "orthographic"} dpr={compact ? [0.85, 1] : [1, 1.5]} shadows={compact ? false : { type: THREE.PCFSoftShadowMap }}
    gl={{ antialias: !compact, alpha: false, powerPreference: compact ? "low-power" : "high-performance" }}
    camera={{ position: [18, 13, -18], fov: 40, near: .1, far: 500, zoom: cameraMode === "orthographic" ? 12 : 1 }}
    onCreated={({ gl }) => { gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = .9; gl.shadowMap.enabled = !compact; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true; }}>
    <World onSelect={onSelect} /><RenderPerformanceMonitor />{!compact && <PostProcessing />}
  </Canvas>;
}
