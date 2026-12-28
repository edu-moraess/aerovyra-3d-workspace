import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type ReferencePlatformId = "gripen-e" | "f35a" | "mq9b" | "quad-uav" | "frigate" | "patrol-vessel";

type Props = { id: ReferencePlatformId; onSelect: (name: string) => void; wireframe?: boolean; simulation?: boolean };

const metal = "#899ba4";
const dark = "#435b68";
const glass = "#28566b";
const edge = "#b8c7cc";

function Part({ name, position, scale, color = metal, onSelect, wireframe = false, rotation = [0,0,0] }: {
  name: string; position: [number,number,number]; scale: [number,number,number]; color?: string;
  onSelect: (name: string) => void; wireframe?: boolean; rotation?: [number,number,number];
}) {
  return <mesh name={name} position={position} scale={scale} rotation={rotation} castShadow receiveShadow
    onClick={(e) => { e.stopPropagation(); onSelect(name); }}>
    <boxGeometry />
    <meshPhysicalMaterial color={color} metalness={0.68} roughness={0.34} clearcoat={0.22} wireframe={wireframe} />
  </mesh>;
}

function Surface({ name, points, side = 1, color = dark, onSelect, wireframe = false, y = 0 }: {
  name: string; points: [number,number][]; side?: 1 | -1; color?: string;
  onSelect: (name: string) => void; wireframe?: boolean; y?: number;
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    points.forEach(([x,z],i) => i ? shape.lineTo(x * side,z) : shape.moveTo(x * side,z));
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape,{depth:0.16,bevelEnabled:true,bevelSegments:3,bevelSize:0.045,bevelThickness:0.035});
    g.rotateX(Math.PI/2); g.computeVertexNormals(); return g;
  },[points,side]);
  return <mesh name={name} geometry={geometry} position={[0,y,0]} castShadow receiveShadow
    onClick={(e) => {e.stopPropagation();onSelect(name);}}>
    <meshPhysicalMaterial color={color} metalness={0.7} roughness={0.34} clearcoat={0.2} wireframe={wireframe}/>
  </mesh>;
}

function Aircraft({ id, onSelect, wireframe = false, simulation = false }: Props) {
  const root = useRef<THREE.Group>(null);
  const stealth = id === "f35a";
  const fuselage = useMemo(() => {
    const sections = stealth
      ? [[-6.2,.05,.07],[-5.3,.2,.18],[-3.2,.48,.34],[0,.62,.46],[3.1,.52,.38],[5.1,.36,.28],[5.8,.2,.18]]
      : [[-6.3,.04,.05],[-5.4,.18,.17],[-3.4,.4,.3],[0,.5,.38],[3.2,.43,.32],[5.2,.31,.24],[5.8,.18,.16]];
    const vertices:number[]=[]; const indices:number[]=[]; const radial=24;
    sections.forEach(([z,rx,ry])=>{for(let i=0;i<=radial;i++){const a=i/radial*Math.PI*2;vertices.push(Math.cos(a)*rx,Math.sin(a)*ry,z);}});
    for(let r=0;r<sections.length-1;r++)for(let i=0;i<radial;i++){const a=r*(radial+1)+i,b=a+radial+1;indices.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
  },[stealth]);
  useFrame(({clock})=>{if(root.current){root.current.position.y=simulation?Math.sin(clock.elapsedTime*.7)*.08:0;root.current.rotation.z=simulation?Math.sin(clock.elapsedTime*.35)*.01:0;}});
  const wing = stealth ? [[.45,-1.4],[5.4,.5],[4.25,1.35],[.45,.7]] as [number,number][] : [[.35,-2.4],[5.65,.15],[5.1,.82],[.45,.55]] as [number,number][];
  return <group ref={root} name={id.toUpperCase()+" reference-inspired model"}>
    <mesh name="fuselage" geometry={fuselage} castShadow onClick={(e)=>{e.stopPropagation();onSelect("fuselage");}}>
      <meshPhysicalMaterial color={metal} metalness={.72} roughness={.3} clearcoat={.25} wireframe={wireframe}/>
    </mesh>
    {([-1,1] as const).map(side=><Surface key={side} name={side<0?"port wing":"starboard wing"} points={wing} side={side} onSelect={onSelect} wireframe={wireframe}/>)}
    <Part name="cockpit canopy" position={[0,.39,-2.05]} scale={[.72,.42,1.65]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
    {stealth ? <>
      {([-1,1] as const).map(side=><Part key={side} name={side<0?"port canted tail":"starboard canted tail"} position={[side*.55,.65,4.35]} scale={[.18,1.15,1.2]} color={dark} rotation={[0,0,side*.16]} onSelect={onSelect} wireframe={wireframe}/>)}
      <Part name="internal equipment bay" position={[0,-.32,.8]} scale={[.52,.12,2.25]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
      <Part name="electro optical sensor" position={[0,.1,-4.8]} scale={[.2,.16,.25]} color="#253a46" onSelect={onSelect} wireframe={wireframe}/>
      <Part name="lift fan access panel" position={[0,.43,-.15]} scale={[.62,.035,.85]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
    </> : <>
      {([-1,1] as const).map(side=><Surface key={side} name={side<0?"port canard":"starboard canard"} points={[[.2,-.75],[1.7,-.15],[1.55,.28],[.2,.2]]} side={side} color={edge} y={.05} onSelect={onSelect} wireframe={wireframe}/>)}
      <Surface name="vertical stabilizer" points={[[.18,3.2],[1.15,4.8],[.25,4.55]]} color={dark} y={.15} onSelect={onSelect} wireframe={wireframe}/>
      <Part name="engine nozzle" position={[0,0,5.65]} scale={[.58,.58,.45]} color="#34434c" onSelect={onSelect} wireframe={wireframe}/>
      <Part name="air intake port" position={[-.55,-.16,.55]} scale={[.25,.34,1.05]} color="#263943" onSelect={onSelect} wireframe={wireframe}/>
      <Part name="air intake starboard" position={[.55,-.16,.55]} scale={[.25,.34,1.05]} color="#263943" onSelect={onSelect} wireframe={wireframe}/>
    </>}
    <Part name="nose landing gear" position={[0,-.48,-3.2]} scale={[.09,.65,.09]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
    {([-1,1] as const).map(side=><Part key={side} name={side<0?"port main landing gear":"starboard main landing gear"} position={[side*1.05,-.48,.85]} scale={[.1,.72,.1]} color={edge} onSelect={onSelect} wireframe={wireframe}/>)}
  </group>;
}

function Reaper({onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(root.current)root.current.position.y=simulation?Math.sin(clock.elapsedTime*.8)*.08:0;});
 return <group ref={root} name="MQ-9B class MALE UAV reference-inspired">
  <Part name="central fuselage" position={[0,0,0]} scale={[.62,.58,7.5]} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="sensor turret" position={[0,-.42,-2.25]} scale={[.72,.62,.85]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="EO IR gimbal" position={[0,-.8,-2.3]} scale={[.34,.34,.34]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
  <Surface name="port wing" points={[[.28,-.85],[9,-.08],[8.65,.72],[.3,.48]]} side={-1} color={metal} onSelect={onSelect} wireframe={wireframe}/>
  <Surface name="starboard wing" points={[[.28,-.85],[9,-.08],[8.65,.72],[.3,.48]]} color={metal} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="port winglet" position={[-8.9,.04,-.2]} scale={[.12,.48,.72]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="starboard winglet" position={[8.9,.04,-.2]} scale={[.12,.48,.72]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="rear V tail port" position={[-.62,.65,3.15]} scale={[.12,1.3,1.65]} rotation={[0,0,-.48]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="rear V tail starboard" position={[.62,.65,3.15]} scale={[.12,1.3,1.65]} rotation={[0,0,.48]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="rear pusher engine" position={[0,.2,3.65]} scale={[.55,.5,.48]} color="#34434c" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="landing gear assembly" position={[0,-.65,.45]} scale={[.12,.8,.12]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
 </group>;
}

function Quad({onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(root.current)root.current.position.y=simulation?1.2+Math.sin(clock.elapsedTime*1.4)*.09:0;});
 return <group ref={root} name="quadcopter reconnaissance UAV reference-inspired">
  <Part name="central avionics fuselage" position={[0,0,0]} scale={[.95,.48,.95]} onSelect={onSelect} wireframe={wireframe}/>
  {([[1,1],[-1,1],[1,-1],[-1,-1]] as const).map(([x,z],i)=><group key={i} position={[x*1.55,0,z*1.55]}>
   <Part name={"carbon arm "+(i+1)} position={[0,0,0]} scale={[2.45,.12,.16]} rotation={[0,x*z*Math.PI/4,0]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name={"motor "+(i+1)} position={[0,.15,0]} scale={[.32,.25,.32]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
   <Part name={"rotor "+(i+1)} position={[0,.3,0]} scale={[1.15,.025,.08]} color={metal} onSelect={onSelect} wireframe={wireframe}/>
  </group>)}
  <Part name="EO IR gimbal" position={[0,-.45,-.55]} scale={[.48,.42,.48]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="battery module" position={[0,-.32,.48]} scale={[.55,.24,.72]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
 </group>;
}

function Ship({id,onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null); const patrol=id==="patrol-vessel";
 useFrame(({clock})=>{if(root.current){root.current.position.y=simulation?Math.sin(clock.elapsedTime*.8)*.06:0;root.current.rotation.z=simulation?Math.sin(clock.elapsedTime*.4)*.008:0;}});
 const hull=useMemo(()=>{const s=new THREE.Shape();s.moveTo(0,-11);s.lineTo(1.35,-8);s.lineTo(1.85,-3);s.lineTo(1.9,6.5);s.lineTo(1.35,10);s.lineTo(-1.35,10);s.lineTo(-1.9,6.5);s.lineTo(-1.85,-3);s.lineTo(-1.35,-8);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.95,bevelEnabled:true,bevelSegments:3,bevelSize:.13,bevelThickness:.12});g.rotateX(Math.PI/2);g.computeVertexNormals();return g;},[]);
 return <group ref={root} name={patrol?"offshore patrol vessel reference-inspired":"multi-role frigate reference-inspired"}>
  <mesh name="ship hull" geometry={hull} position={[0,-.42,0]} castShadow onClick={e=>{e.stopPropagation();onSelect("ship hull");}}><meshPhysicalMaterial color="#344e5d" metalness={.42} roughness={.55} wireframe={wireframe}/></mesh>
  <Part name="main deck" position={[0,.08,0]} scale={[3.65,.18,19]} color="#829198" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="foredeck" position={[0,.2,-7.5]} scale={[2.65,.12,4.2]} color="#9aa8aa" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge superstructure" position={[0,1.05,-2.5]} scale={[2.25,1.85,3.15]} color="#9aa7aa" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge glazing" position={[0,1.72,-4.12]} scale={[1.92,.42,.08]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="integrated sensor mast" position={[0,2.55,-2.25]} scale={[.18,2.15,.18]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="radar panel" position={[0,3.78,-2.25]} scale={[1.05,.38,.34]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="communications dome" position={[.58,3.2,-1.75]} scale={[.42,.42,.42]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
  {patrol ? <>
   <Part name="aft mission deck" position={[0,.22,6.2]} scale={[3.2,.12,5.2]} color="#687d87" onSelect={onSelect} wireframe={wireframe}/>
   <Part name="mission container" position={[0,.82,5.5]} scale={[1.65,1.05,2.1]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="deck gun mount" position={[0,.48,-8.5]} scale={[.72,.55,.72]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="navigation mast" position={[0,2.5,-3.2]} scale={[.1,1.1,.1]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
  </> : <>
   <Part name="aft flight deck" position={[0,.22,7]} scale={[3.5,.12,4.6]} color="#657b84" onSelect={onSelect} wireframe={wireframe}/>
   <Part name="helicopter hangar" position={[0,.78,4.4]} scale={[2.55,1.12,2.4]} color="#71868f" onSelect={onSelect} wireframe={wireframe}/>
   <Part name="VLS deck module" position={[0,.38,-7.15]} scale={[1.8,.38,1.9]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="naval gun mount" position={[0,.52,-9]} scale={[.82,.52,.82]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="port RHIB" position={[-1.58,.5,1.5]} scale={[.36,.34,1.35]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="starboard RHIB" position={[1.58,.5,1.5]} scale={[.36,.34,1.35]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  </>}
 </group>;
}

export function ReferencePlatformModel(props:Props){
 if(props.id==="gripen-e"||props.id==="f35a") return <Aircraft {...props}/>;
 if(props.id==="mq9b") return <Reaper {...props}/>;
 if(props.id==="quad-uav") return <Quad {...props}/>;
 return <Ship {...props}/>;
}
