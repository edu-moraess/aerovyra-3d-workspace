import{useMemo}from'react';import*as THREE from'three';
function Part({name,position,scale,color='#8295a5',rotation=[0,0,0] as [number,number,number],onSelect}:{name:string;position:[number,number,number];scale:[number,number,number];color?:string;rotation?:[number,number,number];onSelect:(n:string)=>void;wireframe?:boolean}){
 const geometry=useMemo(()=>new THREE.BoxGeometry(1,1,1),[]);
 return <mesh name={name} geometry={geometry} position={position} scale={scale} rotation={rotation} castShadow onClick={e=>{e.stopPropagation();onSelect(name)}}><meshStandardMaterial wireframe={wireframe}/> color={color} roughness={.72} metalness={.2}/></mesh>
}
export function Fighter({onSelect,wireframe=false}:{onSelect:(n:string)=>void;wireframe?:boolean}){
 const body=useMemo(()=>{const g=new THREE.CylinderGeometry(.28,.48,8.5,12,1);g.rotateX(Math.PI/2);return g},[]);
 return <group name="fighter-generic-single-engine">
 <mesh name="fuselage" geometry={body} castShadow onClick={e=>{e.stopPropagation();onSelect('fuselage')}}><meshStandardMaterial color="#98a6af" metalness={.28} roughness={.7} wireframe={wireframe}/></mesh>
 <Part name="left-wing" position={[-.05,0,-.55]} scale={[8.4,.16,1.9]} rotation={[0,0,-.035]} color="#718391" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="right-wing" position={[.05,0,-.55]} scale={[8.4,.16,1.9]} rotation={[0,0,.035]} color="#718391" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="horizontal-tail-left" position={[-.03,0,3.35]} scale={[3,.12,.8]} color="#718391" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="horizontal-tail-right" position={[.03,0,3.35]} scale={[3,.12,.8]} color="#718391" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="vertical-tail" position={[0,.62,3.2]} scale={[.14,1.3,1]} color="#607482" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="canopy" position={[0,.34,-1.8]} scale={[.56,.42,1.4]} color="#43869e" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="engine-nozzle" position={[0,0,4.28]} scale={[.56,.56,.32]} color="#48545e" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="nose" position={[0,0,-4.3]} scale={[.42,.42,.62]} color="#aab5bd" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="left-landing-gear" position={[-1.1,-.55,.2]} scale={[.12,.9,.12]} color="#a5b0b8" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="right-landing-gear" position={[1.1,-.55,.2]} scale={[.12,.9,.12]} color="#a5b0b8" onSelect={onSelect} wireframe={wireframe}/>
 <Part name="nose-gear" position={[0,-.55,-2.7]} scale={[.12,.72,.12]} color="#a5b0b8" onSelect={onSelect} wireframe={wireframe}/>
 </group>
}