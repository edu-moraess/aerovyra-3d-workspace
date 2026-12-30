import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useWorkspaceStore } from "../../store/workspaceStore";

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
  const [hovered, setHovered] = useState(false);
  const selected = useWorkspaceStore((state) => state.selectedPart === name);
  return <mesh name={name} position={position} scale={scale} rotation={rotation} castShadow receiveShadow
    onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
    onPointerOut={() => setHovered(false)}
    onClick={(e) => { e.stopPropagation(); onSelect(name); }}>
    <RoundedBox args={[1, 1, 1]} radius={0.08} smoothness={2} />
    <meshPhysicalMaterial color={hovered || selected ? "#b2eaf0" : color} metalness={0.42} roughness={0.42} clearcoat={0.36}
      clearcoatRoughness={0.2} emissive={hovered || selected ? "#126b7c" : "#000000"} emissiveIntensity={selected ? 0.7 : hovered ? 0.4 : 0} wireframe={wireframe} />
    {(hovered || selected) && <Edges threshold={18} color="#7fe5ef" linewidth={1.5} />}
  </mesh>;
}

function Surface({ name, points, side = 1, color = dark, onSelect, wireframe = false, y = 0 }: {
  name: string; points: [number,number][]; side?: 1 | -1; color?: string;
  onSelect: (name: string) => void; wireframe?: boolean; y?: number;
}) {
  const pointsKey = points.map(([x, z]) => `${x},${z}`).join(";");
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    pointsKey.split(";").forEach((point, index) => {
      const [x, z] = point.split(",").map(Number);
      if (index === 0) shape.moveTo(x * side, z);
      else shape.lineTo(x * side, z);
    });
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape,{depth:0.16,bevelEnabled:true,bevelSegments:3,bevelSize:0.045,bevelThickness:0.035});
    g.rotateX(Math.PI/2); g.computeVertexNormals(); return g;
  },[pointsKey,side]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh name={name} geometry={geometry} position={[0,y,0]} castShadow receiveShadow
    onClick={(e) => {e.stopPropagation();onSelect(name);}}>
    <meshPhysicalMaterial color={color} metalness={0.38} roughness={0.44} clearcoat={0.3} clearcoatRoughness={0.22} wireframe={wireframe}/>
  </mesh>;
}

function AerofoilWing({name,span,rootLeading,rootChord,tipLeading,tipChord,side=1,dihedral=0.08,onSelect,wireframe=false}:{
  name:string;span:number;rootLeading:number;rootChord:number;tipLeading:number;tipChord:number;
  side?:1|-1;dihedral?:number;onSelect:(name:string)=>void;wireframe?:boolean;
}) {
  const geometry=useMemo(()=>{
    const spanSteps=28;
    const chordSteps=32;
    const vertices:number[]=[];
    const indices:number[]=[];
    const thickness=(u:number,chord:number)=>{
      const profile=5*0.12*(0.2969*Math.sqrt(Math.max(u,0.0001))-0.1260*u-0.3516*u*u+0.2843*u*u*u-0.1015*u*u*u*u);
      return Math.max(0,profile)*chord;
    };
    for(let surface=0;surface<2;surface++){
      for(let i=0;i<=spanSteps;i++){
        const t=i/spanSteps;
        const x=side*span*t;
        const leading=THREE.MathUtils.lerp(rootLeading,tipLeading,t);
        const chord=THREE.MathUtils.lerp(rootChord,tipChord,t);
        for(let j=0;j<=chordSteps;j++){
          const u=j/chordSteps;
          const camber=0.025*Math.sin(Math.PI*u)*chord;
          const halfThickness=thickness(u,chord);
          const y=dihedral*t+camber+(surface===0?halfThickness:-halfThickness);
          vertices.push(x,y,leading+u*chord);
        }
      }
    }
    const row=chordSteps+1;
    const layer=(spanSteps+1)*row;
    for(let surface=0;surface<2;surface++){
      const offset=surface*layer;
      for(let i=0;i<spanSteps;i++)for(let j=0;j<chordSteps;j++){
        const a=offset+i*row+j,b=a+row;
        if(surface===0)indices.push(a,a+1,b,b,a+1,b+1);
        else indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
    // Close the exposed wingtip between the upper and lower skins.
    const upperTip=spanSteps*row;
    const lowerTip=layer+upperTip;
    for(let j=0;j<chordSteps;j++){
      const upperA=upperTip+j,upperB=upperA+1;
      const lowerA=lowerTip+j,lowerB=lowerA+1;
      indices.push(upperA,lowerA,upperB,lowerA,lowerB,upperB);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  },[span,rootLeading,rootChord,tipLeading,tipChord,side,dihedral]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh name={name} geometry={geometry} castShadow receiveShadow
    onClick={e=>{e.stopPropagation();onSelect(name);}}>
    <meshPhysicalMaterial color={metal} metalness={.38} roughness={.43} clearcoat={.34} clearcoatRoughness={.22} side={THREE.DoubleSide} wireframe={wireframe}/>
  </mesh>;
}

function Aircraft({ id, onSelect, wireframe = false, simulation = false }: Props) {
  const root = useRef<THREE.Group>(null);
  const stealth = id === "f35a";
  const fuselage = useMemo(() => {
    const sections: Array<[number, number, number]> = stealth
      ? [[-6.2,.05,.07],[-5.3,.2,.18],[-3.2,.48,.34],[0,.62,.46],[3.1,.52,.38],[5.1,.36,.28],[5.8,.2,.18]]
      : [[-6.3,.04,.05],[-5.4,.18,.17],[-3.4,.4,.3],[0,.5,.38],[3.2,.43,.32],[5.2,.31,.24],[5.8,.18,.16]];
    const interpolate = (a: number, b: number, c: number, d: number, t: number) =>
      0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t +
        (-a + 3 * b - 3 * c + d) * t * t * t);
    const dense: Array<[number, number, number]> = [];
    const subdivisions = 6;
    for (let index = 0; index < sections.length - 1; index += 1) {
      const p0 = sections[Math.max(0, index - 1)];
      const p1 = sections[index];
      const p2 = sections[index + 1];
      const p3 = sections[Math.min(sections.length - 1, index + 2)];
      for (let step = 0; step < subdivisions; step += 1) {
        const t = step / subdivisions;
        dense.push([
          interpolate(p0[0], p1[0], p2[0], p3[0], t),
          Math.max(0.02, interpolate(p0[1], p1[1], p2[1], p3[1], t)),
          Math.max(0.02, interpolate(p0[2], p1[2], p2[2], p3[2], t)),
        ]);
      }
    }
    dense.push(sections[sections.length - 1]);
    const vertices: number[] = [];
    const indices: number[] = [];
    const radial = 32;
    dense.forEach(([z, rx, ry]) => {
      for (let segment = 0; segment <= radial; segment += 1) {
        const angle = (segment / radial) * Math.PI * 2;
        vertices.push(Math.cos(angle) * rx, Math.sin(angle) * ry, z);
      }
    });
    for (let ring = 0; ring < dense.length - 1; ring += 1) {
      for (let segment = 0; segment < radial; segment += 1) {
        const a = ring * (radial + 1) + segment;
        const b = a + radial + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    // Close the nose and tail rings so the fuselage has no open end faces.
    const noseCenter = vertices.length / 3;
    vertices.push(0, 0, dense[0][0]);
    const tailCenter = vertices.length / 3;
    vertices.push(0, 0, dense[dense.length - 1][0]);
    const tailRing = (dense.length - 1) * (radial + 1);
    for (let segment = 0; segment < radial; segment += 1) {
      indices.push(noseCenter, segment + 1, segment);
      indices.push(tailCenter, tailRing + segment, tailRing + segment + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }, [stealth]);
  useEffect(() => () => fuselage.dispose(), [fuselage]);
  useFrame(({clock})=>{if(root.current){root.current.position.y=simulation?Math.sin(clock.elapsedTime*.7)*.08:0;root.current.rotation.z=simulation?Math.sin(clock.elapsedTime*.35)*.01:0;}});
  return <group ref={root} name={id.toUpperCase()+" reference-inspired model"}>
    <mesh name="fuselage" geometry={fuselage} castShadow onClick={(e)=>{e.stopPropagation();onSelect("fuselage");}}>
      <meshPhysicalMaterial color={metal} metalness={.38} roughness={.42} clearcoat={.42} clearcoatRoughness={.2} wireframe={wireframe}/>
      <Edges threshold={24} color="#7fe5ef" linewidth={1.25} />
    </mesh>
    {([-1,1] as const).map(side=><AerofoilWing key={side} name={side<0?"port wing":"starboard wing"}
      span={stealth?5.25:5.3} rootLeading={stealth ? -1.4 : -2.4} rootChord={stealth?2.1:2.95}
      tipLeading={stealth ? 0.5 : 0.15} tipChord={stealth?0.85:.72} side={side}
      dihedral={stealth ? 0.12 : 0.08} onSelect={onSelect} wireframe={wireframe}/>)}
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
    {/* Exhaust nozzle: concentric metallic rings and a recessed hot-section core. */}
    <group name="engine exhaust assembly" position={[0,0,5.62]} rotation={[Math.PI/2,0,0]}>
      <mesh><cylinderGeometry args={[stealth ? .34 : .29, stealth ? .43 : .37, .72, 40, 1, true]} /><meshPhysicalMaterial color="#34434c" metalness={.88} roughness={.27} side={THREE.DoubleSide} wireframe={wireframe}/></mesh>
      <mesh position={[0,.37,0]}><torusGeometry args={[stealth ? .39 : .33,.055,10,40]}/><meshPhysicalMaterial color={edge} metalness={.86} roughness={.24}/></mesh>
      <mesh position={[0,-.27,0]}><circleGeometry args={[stealth ? .29 : .24,32]}/><meshStandardMaterial color="#111c23" metalness={.72} roughness={.42}/></mesh>
      <mesh position={[0,-.285,0]}><torusGeometry args={[stealth ? .17 : .14,.025,8,28]}/><meshPhysicalMaterial color="#788b94" metalness={.9} roughness={.3}/></mesh>
    </group>
    {/* Thin control-surface breaks make the wing planform read as an engineered airframe. */}
    {([-1,1] as const).map(side=><group key={side} scale={[side,1,1]}>
      <mesh position={[3.25,.035,.53]} rotation={[0,-.12,0]}>
        <boxGeometry args={[.025,.018,1.18]}/><meshBasicMaterial color="#344b57" transparent opacity={.78}/>
      </mesh>
      <mesh position={[4.45,.035,.32]} rotation={[0,-.08,0]}>
        <boxGeometry args={[.022,.018,.72]}/><meshBasicMaterial color="#344b57" transparent opacity={.72}/>
      </mesh>
      <mesh position={[4.98,.02,.35]}>
        <sphereGeometry args={[.075,12,10]}/><meshBasicMaterial color={side < 0 ? "#e34b4b" : "#55d58a"} toneMapped={false}/>
      </mesh>
    </group>)}
    {/* Landing gear includes wheel hubs instead of terminating in bare struts. */}
    <Part name="nose landing gear" position={[0,-.48,-3.2]} scale={[.09,.65,.09]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
    <group name="nose wheel assembly" position={[0,-.82,-3.2]} rotation={[Math.PI/2,0,0]}>
      <mesh><cylinderGeometry args={[.16,.16,.11,24]}/><meshStandardMaterial color="#17232a" roughness={.82}/></mesh>
      <mesh position={[0,.061,0]}><cylinderGeometry args={[.075,.075,.014,20]}/><meshPhysicalMaterial color={edge} metalness={.82} roughness={.28}/></mesh>
    </group>
    {([-1,1] as const).map(side=><group key={side}>
      <Part name={side<0?"port main landing gear":"starboard main landing gear"} position={[side*1.05,-.48,.85]} scale={[.1,.72,.1]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
      <group position={[side*1.05,-.83,.85]} rotation={[Math.PI/2,0,0]}>
        <mesh><cylinderGeometry args={[.22,.22,.13,24]}/><meshStandardMaterial color="#17232a" roughness={.84}/></mesh>
        <mesh position={[0,.071,0]}><cylinderGeometry args={[.105,.105,.016,20]}/><meshPhysicalMaterial color={edge} metalness={.82} roughness={.28}/></mesh>
      </group>
    </group>)}
  </group>;
}

function Reaper({onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null);
 const body=useMemo(()=>{
  const stations:Array<[number,number,number,number]>=[
   [-3.85,.035,.045,-.02],[-3.35,.16,.15,-.015],[-2.55,.29,.25,0],
   [-1.2,.39,.34,.015],[.65,.43,.36,.02],[2.1,.34,.29,.015],
   [3.15,.23,.2,0],[3.78,.12,.12,-.01]
  ];
  const radial=32,vertices:number[]=[],indices:number[]=[];
  stations.forEach(([z,rx,ry,cy])=>{
   for(let i=0;i<=radial;i++){
    const a=i/radial*Math.PI*2;
    vertices.push(Math.cos(a)*rx,cy+Math.sin(a)*ry,z);
   }
  });
  for(let r=0;r<stations.length-1;r++)for(let i=0;i<radial;i++){
   const a=r*(radial+1)+i,b=a+radial+1;
   indices.push(a,a+1,b,b,a+1,b+1);
  }
  // Seal both ends of the tapered fuselage mesh.
  const noseCenter=vertices.length/3;
  vertices.push(0,stations[0][3],stations[0][0]);
  const tailCenter=vertices.length/3;
  vertices.push(0,stations[stations.length-1][3],stations[stations.length-1][0]);
  const tailRing=(stations.length-1)*(radial+1);
  for(let i=0;i<radial;i++){
   indices.push(noseCenter,i+1,i);
   indices.push(tailCenter,tailRing+i,tailRing+i+1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
 },[]);
 useEffect(()=>()=>body.dispose(),[body]);
 useFrame(({clock})=>{if(root.current)root.current.position.y=simulation?Math.sin(clock.elapsedTime*.8)*.08:0;});
 return <group ref={root} name="MQ-9B class MALE UAV reference-inspired">
  <mesh name="central fuselage" geometry={body} castShadow receiveShadow
   onClick={e=>{e.stopPropagation();onSelect("central fuselage");}}>
   <meshPhysicalMaterial color={metal} metalness={.34} roughness={.43} clearcoat={.4} wireframe={wireframe}/>
   <Edges threshold={24} color="#7fe5ef" linewidth={1.2}/>
  </mesh>
  <Part name="sensor turret" position={[0,-.42,-2.25]} scale={[.72,.62,.85]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="EO IR gimbal" position={[0,-.8,-2.3]} scale={[.34,.34,.34]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
  <AerofoilWing name="port wing" span={8.8} rootLeading={-.85} rootChord={1.33} tipLeading={-.08} tipChord={.8} side={-1} dihedral={.16} onSelect={onSelect} wireframe={wireframe}/>
  <AerofoilWing name="starboard wing" span={8.8} rootLeading={-.85} rootChord={1.33} tipLeading={-.08} tipChord={.8} side={1} dihedral={.16} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="port winglet" position={[-8.9,.04,-.2]} scale={[.12,.48,.72]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="starboard winglet" position={[8.9,.04,-.2]} scale={[.12,.48,.72]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="rear V tail port" position={[-.62,.65,3.15]} scale={[.12,1.3,1.65]} rotation={[0,0,-.48]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="rear V tail starboard" position={[.62,.65,3.15]} scale={[.12,1.3,1.65]} rotation={[0,0,.48]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="rear pusher engine" position={[0,.2,3.65]} scale={[.55,.5,.48]} color="#34434c" onSelect={onSelect} wireframe={wireframe}/>
  <group name="rear pusher propeller" position={[0,.2,3.98]} rotation={[Math.PI/2,0,0]}>
   <mesh><cylinderGeometry args={[.13,.16,.24,20]}/><meshStandardMaterial color="#8799a1" metalness={.82} roughness={.3}/></mesh>
   {([-1,1] as const).map(side=><mesh key={side} rotation={[0,0,side*.48]} position={[side*.13,.55,0]}>
    <boxGeometry args={[.13,1.02,.035]}/><meshPhysicalMaterial color="#354b57" metalness={.42} roughness={.48}/>
   </mesh>)}
  </group>
  <group name="UAV landing gear">
   <Part name="nose landing gear strut" position={[0,-.48,-2.65]} scale={[.075,.62,.075]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
   <group name="nose wheel" position={[0,-.8,-2.65]} rotation={[Math.PI/2,0,0]}>
    <mesh><cylinderGeometry args={[.14,.14,.1,20]}/><meshStandardMaterial color="#17232a" roughness={.84}/></mesh>
    <mesh position={[0,.056,0]}><cylinderGeometry args={[.065,.065,.012,16]}/><meshPhysicalMaterial color={edge} metalness={.82} roughness={.28}/></mesh>
   </group>
   {([-1,1] as const).map(side=><group key={side}>
    <Part name={side<0?"port main gear strut":"starboard main gear strut"} position={[side*.72,-.48,1.15]} scale={[.085,.68,.085]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
    <group name={side<0?"port main wheel":"starboard main wheel"} position={[side*.72,-.82,1.15]} rotation={[Math.PI/2,0,0]}>
     <mesh><cylinderGeometry args={[.2,.2,.12,20]}/><meshStandardMaterial color="#17232a" roughness={.84}/></mesh>
     <mesh position={[0,.066,0]}><cylinderGeometry args={[.09,.09,.014,16]}/><meshPhysicalMaterial color={edge} metalness={.82} roughness={.28}/></mesh>
    </group>
   </group>)}
  </group>
 </group>;
}

function Quad({onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(root.current)root.current.position.y=simulation?1.2+Math.sin(clock.elapsedTime*1.4)*.09:0;});
 return <group ref={root} name="quadcopter reconnaissance UAV reference-inspired">
  <Part name="central avionics fuselage" position={[0,0,0]} scale={[.95,.48,.95]} onSelect={onSelect} wireframe={wireframe}/>
  {([[1,1],[-1,1],[1,-1],[-1,-1]] as const).map(([x,z],i)=>{
   const podX=x*1.55;
   const podZ=z*1.35;
   const armLength=Math.hypot(1.55,1.35)+.3;
   return <group key={i}>
    <Part name={"carbon arm "+(i+1)} position={[x*.775,0,z*.675]} scale={[armLength,.14,.18]}
      rotation={[0,Math.atan2(-z,x),0]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
    <group name={"motor assembly "+(i+1)} position={[podX,.17,podZ]}>
     <mesh name={"motor bell "+(i+1)} castShadow>
      <cylinderGeometry args={[.19,.2,.24,24]}/>
      <meshPhysicalMaterial color={edge} metalness={.82} roughness={.28}/>
     </mesh>
     <mesh position={[0,.13,0]}>
      <cylinderGeometry args={[.11,.11,.045,20]}/>
      <meshStandardMaterial color="#354b57" metalness={.72} roughness={.32}/>
     </mesh>
     <mesh position={[0,.17,0]}>
      <cylinderGeometry args={[.045,.045,.045,16]}/>
      <meshPhysicalMaterial color="#b8c7cc" metalness={.88} roughness={.22}/>
     </mesh>
    </group>
    <group name={"two-blade propeller "+(i+1)} position={[podX,.38,podZ]}>
     {[0,Math.PI/2].map((angle,blade)=><mesh key={blade} rotation={[0,angle,0]} castShadow
       onClick={e=>{e.stopPropagation();onSelect("rotor "+(i+1));}}>
      <mesh position={[0,0,.36]}>
       <boxGeometry args={[.105,.025,.76]}/>
       <meshPhysicalMaterial color={metal} metalness={.62} roughness={.36} wireframe={wireframe}/>
      </mesh>
      <mesh position={[0,0,.73]}>
       <boxGeometry args={[.075,.02,.12]}/>
       <meshStandardMaterial color="#354b57" metalness={.48} roughness={.42}/>
      </mesh>
     </mesh>)}
    </group>
   </group>;
  })}
  <Part name="upper avionics cover" position={[0,.27,0]} scale={[.72,.12,.72]} color="#718791" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="EO IR gimbal" position={[0,-.45,-.55]} scale={[.48,.42,.48]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
  <group name="gimbal optical assembly" position={[0,-.48,-.82]} rotation={[Math.PI/2,0,0]}>
   <mesh><cylinderGeometry args={[.17,.2,.16,24]}/><meshPhysicalMaterial color="#344e5d" metalness={.72} roughness={.3}/></mesh>
   <mesh position={[0,0,.09]}><circleGeometry args={[.125,24]}/><meshPhysicalMaterial color="#142b38" metalness={.25} roughness={.12} clearcoat={1}/></mesh>
   <mesh position={[0,0,.095]}><circleGeometry args={[.065,20]}/><meshBasicMaterial color="#6ec8df" toneMapped={false}/></mesh>
  </group>
  <Part name="battery module" position={[0,-.32,.48]} scale={[.55,.24,.72]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <group name="landing skid assemblies">
   {([-1,1] as const).map(side=><group key={side}>
    <mesh position={[side*.58,-.62,.05]} rotation={[Math.PI/2,0,0]} castShadow>
     <cylinderGeometry args={[.055,.055,2.15,12]}/>
     <meshStandardMaterial color="#8b9da5" metalness={.78} roughness={.3}/>
    </mesh>
    {([-1,1] as const).map(end=><mesh key={end} position={[side*.58,-.43,end*.72]} castShadow>
     <cylinderGeometry args={[.045,.055,.42,12]}/>
     <meshPhysicalMaterial color="#718791" metalness={.62} roughness={.38}/>
    </mesh>)}
   </group>)}
   {([-1,1] as const).map(end=><mesh key={end} position={[0,-.57,end*.72]}>
    <boxGeometry args={[1.18,.08,.1]}/><meshStandardMaterial color="#718791" metalness={.62} roughness={.38}/>
   </mesh>)}
  </group>
 </group>;
}

function Ship({id,onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null); const patrol=id==="patrol-vessel";
 useFrame(({clock})=>{if(root.current){root.current.position.y=simulation?Math.sin(clock.elapsedTime*.8)*.06:0;root.current.rotation.z=simulation?Math.sin(clock.elapsedTime*.4)*.008:0;}});
 const hull=useMemo(()=>{
  // Longitudinal stations define a tapered naval hull with a narrow bow,
  // fuller midship sections and a distinct transom. Each station is
  // lofted through an elliptical cross-section rather than extruding a plan view.
  const frigateStations:Array<[number,number,number,number]>=[
   [-11.15,.035,.12,-.48],[-10.45,.58,.34,-.48],[-8.8,.98,.48,-.49],
   [-6.2,1.35,.56,-.5],[-2.8,1.66,.61,-.51],[1.8,1.82,.64,-.52],
   [5.8,1.78,.62,-.52],[8.35,1.48,.57,-.5],[10.05,.96,.48,-.47],[10.48,.78,.43,-.46]
  ];
  // The patrol hull is shorter in profile, fuller through the shoulders and
  // carries a shallower draft than the longer, finer-lined frigate hull.
  const patrolStations:Array<[number,number,number,number]>=[
   [-10.25,.045,.11,-.36],[-9.55,.52,.27,-.38],[-8.0,.91,.37,-.4],
   [-5.8,1.28,.45,-.41],[-2.5,1.56,.5,-.42],[2.0,1.68,.52,-.42],
   [5.7,1.61,.5,-.41],[8.1,1.32,.45,-.39],[9.65,.84,.35,-.36],[10.05,.62,.3,-.35]
  ];
  const stations=patrol?patrolStations:frigateStations;
  const radial=40;
  const vertices:number[]=[];
  const indices:number[]=[];
  stations.forEach(([z,beam,depth,centerY])=>{
   for(let segment=0;segment<=radial;segment++){
    const angle=segment/radial*Math.PI*2;
    vertices.push(Math.cos(angle)*beam,centerY+Math.sin(angle)*depth,z);
   }
  });
  for(let ring=0;ring<stations.length-1;ring++){
   for(let segment=0;segment<radial;segment++){
    const a=ring*(radial+1)+segment;
    const b=a+radial+1;
    indices.push(a,b,a+1,a+1,b,b+1);
   }
  }
  // Close bow and transom rings to avoid visible open hull ends.
  const bowCenter=vertices.length/3;
  vertices.push(0,stations[0][3],stations[0][0]);
  const sternCenter=vertices.length/3;
  vertices.push(0,stations[stations.length-1][3],stations[stations.length-1][0]);
  const sternRing=(stations.length-1)*(radial+1);
  for(let segment=0;segment<radial;segment++){
   indices.push(bowCenter,segment+1,segment);
   indices.push(sternCenter,sternRing+segment,sternRing+segment+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
 },[patrol]);
 const deck=useMemo(()=>{
  const s=new THREE.Shape();
  if(patrol){
   s.moveTo(0,-9.9);s.lineTo(.78,-8.7);s.lineTo(1.22,-5.2);s.lineTo(1.55,3.8);
   s.lineTo(1.42,7.4);s.lineTo(.82,9.25);s.lineTo(0,9.65);s.lineTo(-.82,9.25);
   s.lineTo(-1.42,7.4);s.lineTo(-1.55,3.8);s.lineTo(-1.22,-5.2);s.lineTo(-.78,-8.7);
  }else{
   s.moveTo(0,-10.6);s.lineTo(1.0,-9.1);s.lineTo(1.42,-5.3);s.lineTo(1.68,4.8);
   s.lineTo(1.43,8.1);s.lineTo(.86,9.75);s.lineTo(0,10.25);s.lineTo(-.86,9.75);
   s.lineTo(-1.43,8.1);s.lineTo(-1.68,4.8);s.lineTo(-1.42,-5.3);s.lineTo(-1.0,-9.1);
  }
  s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSegments:3,bevelSize:.07,bevelThickness:.04});
  g.rotateX(Math.PI/2);g.computeVertexNormals();return g;
 },[patrol]);
 useEffect(()=>()=>{hull.dispose();deck.dispose();},[hull,deck]);
 return <group ref={root} name={patrol?"offshore patrol vessel reference-inspired":"multi-role frigate reference-inspired"}>
  <mesh name="ship hull" geometry={hull} position={[0,0,0]} castShadow receiveShadow
   onClick={e=>{e.stopPropagation();onSelect("ship hull");}}>
    <meshPhysicalMaterial color="#344e5d" metalness={.42} roughness={.48} clearcoat={.24} clearcoatRoughness={.3} side={THREE.DoubleSide} wireframe={wireframe}/>
    <Edges threshold={24} color="#7fe5ef" linewidth={1.25} />
  </mesh>
  <mesh name="main deck" geometry={deck} position={[0,.18,0]} castShadow receiveShadow
   onClick={e=>{e.stopPropagation();onSelect("main deck");}}>
   <meshPhysicalMaterial color="#829198" metalness={.46} roughness={.5} clearcoat={.28} clearcoatRoughness={.3} wireframe={wireframe}/>
   <Edges threshold={20} color="#7fe5ef" linewidth={1.1} />
  </mesh>
  <Part name="foredeck" position={[0,.2,-7.5]} scale={[2.55,.12,4.2]} color="#9aa8aa" onSelect={onSelect} wireframe={wireframe}/>
  {/* Twin shaft lines, rudders and propellers give the aft underwater profile a readable marine silhouette. */}
  {([-1,1] as const).map(side=><group key={side} name={side<0?"port propulsion train":"starboard propulsion train"}>
   <mesh name={side<0?"port propeller shaft":"starboard propeller shaft"} position={[side*.72,-.83,8.75]} rotation={[Math.PI/2,0,side*.09]} castShadow>
    <cylinderGeometry args={[.075,.095,1.15,16]}/>
    <meshStandardMaterial color="#8799a1" metalness={.86} roughness={.28}/>
   </mesh>
   <group name={side<0?"port screw propeller":"starboard screw propeller"} position={[side*.78,-.9,9.38]} rotation={[Math.PI/2,0,0]}>
    <mesh><cylinderGeometry args={[.16,.2,.24,20]}/><meshPhysicalMaterial color="#aab8bd" metalness={.9} roughness={.24}/></mesh>
    {Array.from({length:4},(_,blade)=><mesh key={blade} rotation={[0,0,blade*Math.PI/2+.25]} position={[0,.24,0]} castShadow>
     <shapeGeometry args={[(()=>{const shape=new THREE.Shape();shape.moveTo(-.07,0);shape.quadraticCurveTo(-.2,.28,-.035,.48);shape.quadraticCurveTo(.11,.36,.07,.08);shape.closePath();return shape;})()]}/>
     <meshStandardMaterial color="#9aaab0" metalness={.88} roughness={.26} side={THREE.DoubleSide}/>
    </mesh>)}
   </group>
   <mesh name={side<0?"port rudder":"starboard rudder"} position={[side*.72,-.78,9.72]} rotation={[0,0,side*.08]} castShadow>
    <boxGeometry args={[.09,.72,.42]}/><meshPhysicalMaterial color="#506975" metalness={.48} roughness={.46}/>
   </mesh>
  </group>)}
  <Part name="port deck bulwark" position={[-1.56,.28,.1]} scale={[.09,.28,15.8]} color="#627985" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="starboard deck bulwark" position={[1.56,.28,.1]} scale={[.09,.28,15.8]} color="#627985" onSelect={onSelect} wireframe={wireframe}/>
  {/* Perimeter safety rails with repeated stanchions and continuous top rails. */}
  {([-1,1] as const).map(side=><group key={side} name={side < 0 ? "port safety rail" : "starboard safety rail"}>
    {Array.from({length:17},(_,index)=><mesh key={index} position={[side*1.62,.57,-7.6+index*.96]} castShadow>
      <cylinderGeometry args={[.025,.025,.62,8]}/><meshStandardMaterial color="#aab9bf" metalness={.72} roughness={.32}/>
    </mesh>)}
    <mesh position={[side*1.62,.86,.08]}><boxGeometry args={[.045,.045,15.8]}/><meshPhysicalMaterial color="#b8c7cc" metalness={.78} roughness={.28}/></mesh>
    <mesh position={[side*1.62,.62,.08]}><boxGeometry args={[.035,.035,15.8]}/><meshPhysicalMaterial color="#82959e" metalness={.68} roughness={.34}/></mesh>
  </group>)}
  <Part name="bridge superstructure" position={[0,patrol ? 0.9 : 1.02,-2.55]} scale={[patrol ? 1.82 : 2.12,patrol ? 1.34 : 1.62,patrol ? 2.48 : 2.95]} color="#9aa7aa" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge roof" position={[0,patrol ? 1.62 : 1.88,-2.55]} scale={[patrol ? 1.94 : 2.24,.13,patrol ? 2.58 : 3.05]} color="#6d818a" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge glazing" position={[0,patrol ? 1.28 : 1.52,-4.08]} scale={[patrol ? 1.58 : 1.86,.42,.08]} color={glass} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="integrated sensor mast" position={[0,patrol ? 2.22 : 2.55,-2.25]} scale={[.16,patrol ? 1.42 : 1.75,.16]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="radar panel" position={[0,patrol?3.02:3.58,-2.25]} scale={[patrol ? 0.72 : 0.92,.32,.3]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="communications dome" position={[.58,3.05,-1.75]} scale={[.4,.4,.4]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
  {patrol ? <>
   <Part name="aft mission deck" position={[0,.22,6.2]} scale={[3.0,.12,5.0]} color="#687d87" onSelect={onSelect} wireframe={wireframe}/>
   <Part name="mission container" position={[0,.78,5.5]} scale={[1.55,.92,2.0]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="deck gun mount" position={[0,.48,-8.5]} scale={[.72,.55,.72]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="navigation mast" position={[0,2.5,-3.2]} scale={[.1,1.1,.1]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
  </> : <>
   <Part name="aft flight deck" position={[0,.22,7]} scale={[3.3,.12,4.6]} color="#657b84" onSelect={onSelect} wireframe={wireframe}/>
   <Part name="helicopter hangar" position={[0,.78,4.4]} scale={[2.42,1.02,2.3]} color="#71868f" onSelect={onSelect} wireframe={wireframe}/>
   <Part name="VLS deck module" position={[0,.38,-7.15]} scale={[1.8,.38,1.9]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="naval gun mount" position={[0,.52,-9]} scale={[.82,.52,.82]} color={edge} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="port RHIB" position={[-1.48,.5,1.5]} scale={[.34,.32,1.25]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
   <Part name="starboard RHIB" position={[1.48,.5,1.5]} scale={[.34,.32,1.25]} color={dark} onSelect={onSelect} wireframe={wireframe}/>
  </>}
 </group>;
}

export function ReferencePlatformModel(props:Props){
 if(props.id==="gripen-e"||props.id==="f35a") return <Aircraft {...props}/>;
 if(props.id==="mq9b") return <Reaper {...props}/>;
 if(props.id==="quad-uav") return <Quad {...props}/>;
 return <Ship {...props}/>;
}
