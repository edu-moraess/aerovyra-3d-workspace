import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
type Props={onSelect:(name:string)=>void;wireframe?:boolean;simulation?:boolean};
function Surface({name,side=1,points,onSelect,wireframe=false,color='#657b89'}:{name:string;side?:1|-1;points:[number,number][];onSelect:(n:string)=>void;wireframe?:boolean;color?:string}){
 const geometry=useMemo(()=>{const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x*side,z):s.moveTo(x*side,z));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSegments:1,bevelSize:.035,bevelThickness:.025});g.rotateX(Math.PI/2);g.computeVertexNormals();return g},[points,side]);
 return <mesh name={name} geometry={geometry} position={[0,.12,0]} castShadow onClick={e=>{e.stopPropagation();onSelect(name)}}><meshStandardMaterial color={color} roughness={.68} metalness={.28} wireframe={wireframe}/></mesh>
}
function Part({name,position,scale,color='#718391',rotation=[0,0,0] as [number,number,number],onSelect,wireframe=false}:{name:string;position:[number,number,number];scale:[number,number,number];color?:string;rotation?:[number,number,number];onSelect:(n:string)=>void;wireframe?:boolean}){
 return <mesh name={name} position={position} scale={scale} rotation={rotation} castShadow onClick={e=>{e.stopPropagation();onSelect(name)}}><boxGeometry/><meshStandardMaterial color={color} roughness={.62} metalness={.32} wireframe={wireframe}/></mesh>
}
export function Fighter({onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null);
 const fuselage=useMemo(()=>{const p=[new THREE.Vector2(.43,-5.3),new THREE.Vector2(.48,-4.8),new THREE.Vector2(.58,-3.7),new THREE.Vector2(.62,-1.5),new THREE.Vector2(.58,1.7),new THREE.Vector2(.48,3.7),new THREE.Vector2(.25,4.7),new THREE.Vector2(.02,5)];const g=new THREE.LatheGeometry(p,32);g.rotateX(-Math.PI/2);return g},[]);
 const wing=[[.42,-2.15],[4.95,.55],[4.65,1.12],[.48,.52]] as [number,number][];
 const tail=[[.28,2.9],[2.15,4.05],[1.92,4.45],[.25,3.75]] as [number,number][];
 useFrame(({clock})=>{if(root.current){root.current.position.y=simulation?Math.sin(clock.elapsedTime*1.25)*.09:0;root.current.rotation.z=simulation?Math.sin(clock.elapsedTime*.55)*.018:0}});
 return <group ref={root} name="AEROVYRA-FX01-MULTIROLE">
  <mesh name="fuselage" geometry={fuselage} castShadow onClick={e=>{e.stopPropagation();onSelect('fuselage')}}><meshStandardMaterial color="#8799a5" metalness={.34} roughness={.58} wireframe={wireframe}/></mesh>
  <Surface name="left-delta-wing" side={-1} points={wing} onSelect={onSelect} wireframe={wireframe}/><Surface name="right-delta-wing" points={wing} onSelect={onSelect} wireframe={wireframe}/>
  <Surface name="left-horizontal-tail" side={-1} points={tail} onSelect={onSelect} wireframe={wireframe} color="#536b79"/><Surface name="right-horizontal-tail" points={tail} onSelect={onSelect} wireframe={wireframe} color="#536b79"/>
  <Part name="left-canted-fin" position={[-.48,.85,3.75]} scale={[.16,1.35,1.25]} rotation={[0,0,-.18]} onSelect={onSelect} wireframe={wireframe} color="#526a78"/><Part name="right-canted-fin" position={[.48,.85,3.75]} scale={[.16,1.35,1.25]} rotation={[0,0,.18]} onSelect={onSelect} wireframe={wireframe} color="#526a78"/>
  <Part name="canopy-frame" position={[0,.49,-1.65]} scale={[.86,.56,1.9]} color="#3e7187" onSelect={onSelect} wireframe={wireframe}/>
  <mesh name="canopy-glass" position={[0,.72,-1.7]} scale={[.36,.34,.86]} onClick={e=>{e.stopPropagation();onSelect('canopy-glass')}}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#4e9db5" metalness={.55} roughness={.18} transparent opacity={.72} wireframe={wireframe}/></mesh>
  <Part name="left-air-intake" position={[-.57,-.12,.35]} scale={[.34,.42,1.35]} color="#344550" onSelect={onSelect} wireframe={wireframe}/><Part name="right-air-intake" position={[.57,-.12,.35]} scale={[.34,.42,1.35]} color="#344550" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="engine-exhaust" position={[0,.02,4.85]} scale={[.72,.72,.52]} color="#3b454d" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="nose-sensor" position={[0,-.08,-5.12]} scale={[.13,.13,.18]} color="#293943" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="left-wing-flap" position={[-2.35,-.02,.95]} scale={[1.9,.08,.28]} color="#82939c" onSelect={onSelect} wireframe={wireframe}/><Part name="right-wing-flap" position={[2.35,-.02,.95]} scale={[1.9,.08,.28]} color="#82939c" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="left-gear" position={[-1.15,-.48,.75]} scale={[.1,.72,.1]} color="#aab5bb" onSelect={onSelect} wireframe={wireframe}/><Part name="right-gear" position={[1.15,-.48,.75]} scale={[.1,.72,.1]} color="#aab5bb" onSelect={onSelect} wireframe={wireframe}/><Part name="nose-gear" position={[0,-.42,-3.25]} scale={[.1,.6,.1]} color="#aab5bb" onSelect={onSelect} wireframe={wireframe}/>
 </group>
}