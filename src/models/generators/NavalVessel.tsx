import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
type Props={onSelect:(name:string)=>void;wireframe?:boolean;simulation?:boolean};
function Part({name,position,scale,color='#81929a',onSelect,wireframe=false}:{name:string;position:[number,number,number];scale:[number,number,number];color?:string;onSelect:(n:string)=>void;wireframe?:boolean}){
 return <mesh name={name} position={position} scale={scale} castShadow receiveShadow onClick={e=>{e.stopPropagation();onSelect(name)}}><boxGeometry/><meshStandardMaterial color={color} roughness={.7} metalness={.25} wireframe={wireframe}/></mesh>
}
export function NavalVessel({onSelect,wireframe=false,simulation=false}:Props){
 const root=useRef<THREE.Group>(null);
 const hull=useMemo(()=>{const s=new THREE.Shape();s.moveTo(0,-12);s.lineTo(1.45,-9);s.lineTo(2.05,-4.5);s.lineTo(2.15,6.8);s.lineTo(1.55,10.8);s.lineTo(-1.55,10.8);s.lineTo(-2.15,6.8);s.lineTo(-2.05,-4.5);s.lineTo(-1.45,-9);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1.05,bevelEnabled:true,bevelSegments:2,bevelSize:.12,bevelThickness:.12});g.rotateX(Math.PI/2);g.computeVertexNormals();return g},[]);
 useFrame(({clock})=>{if(root.current){root.current.position.y=simulation?Math.sin(clock.elapsedTime*.8)*.07:0;root.current.rotation.z=simulation?Math.sin(clock.elapsedTime*.48)*.009:0}});
 return <group ref={root} name="AEROVYRA-NV01">
  <mesh name="naval-hull" geometry={hull} position={[0,-.42,0]} castShadow onClick={e=>{e.stopPropagation();onSelect('naval-hull')}}><meshStandardMaterial color="#536d7c" metalness={.32} roughness={.66} wireframe={wireframe}/></mesh>
  <Part name="main-deck" position={[0,.12,.2]} scale={[3.9,.22,19.5]} color="#89969b" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="forward-deck" position={[0,.3,-7.5]} scale={[2.8,.16,5.2]} color="#a0a9a9" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge-superstructure" position={[0,1.12,-2.2]} scale={[2.25,1.85,3.5]} color="#a4adae" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge-upper-level" position={[0,2.2,-2.1]} scale={[1.85,.5,2.45]} color="#879ba5" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="bridge-glazing" position={[0,2.18,-3.38]} scale={[1.55,.35,.08]} color="#3e8195" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="aft-flight-deck" position={[0,.27,6.55]} scale={[3.75,.12,6.1]} color="#667b83" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="hangar" position={[0,.72,4]} scale={[2.65,.95,2.25]} color="#87979c" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="sensor-mast" position={[0,3.05,-1.6]} scale={[.16,1.75,.16]} color="#b1b9ba" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="radar-array" position={[0,3.72,-1.6]} scale={[1.1,.12,.62]} color="#5d7f8d" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="communications-dish" position={[.55,3.42,-1.25]} scale={[.46,.1,.46]} color="#aab7ba" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="port-navigation-mast" position={[-.9,2.8,-2.2]} scale={[.1,1,.1]} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="starboard-navigation-mast" position={[.9,2.8,-2.2]} scale={[.1,1,.1]} onSelect={onSelect} wireframe={wireframe}/>
  <Part name="port-life-raft" position={[-1.55,.72,0]} scale={[.32,.45,1.5]} color="#c2a66e" onSelect={onSelect} wireframe={wireframe}/>
  <Part name="starboard-life-raft" position={[1.55,.72,0]} scale={[.32,.45,1.5]} color="#c2a66e" onSelect={onSelect} wireframe={wireframe}/>
 </group>
}