import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Fighter } from '../models/generators/Fighter';
import { NavalVessel } from '../models/generators/NavalVessel';
import { useWorkspaceStore, type View } from '../store/workspaceStore';
function CameraRig(){
 const {camera}=useThree();const view=useWorkspaceStore(s=>s.view);const platform=useWorkspaceStore(s=>s.platform);const controls=useRef<any>(null);
 useEffect(()=>{const d=platform==='naval'?30:16;const p:Record<View,[number,number,number]>={iso:[d,d*.72,-d],top:[0,d*2,.001],bottom:[0,-d*2,.001],front:[0,3,-d*1.65],back:[0,3,d*1.65],left:[-d*1.65,3,0],right:[d*1.65,3,0]};camera.position.set(...p[view]);if(view==='top')camera.up.set(0,0,-1);else if(view==='bottom')camera.up.set(0,0,1);else camera.up.set(0,1,0);camera.lookAt(0,0,0);camera.updateProjectionMatrix();controls.current?.target.set(0,0,0);controls.current?.update()},[camera,view,platform]);
 return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={.08} minDistance={3} maxDistance={110} screenSpacePanning rotateSpeed={.7} panSpeed={.8}/>;
}
function World({onSelect}:{onSelect:(n:string)=>void}){
 const display=useWorkspaceStore(s=>s.display);const platform=useWorkspaceStore(s=>s.platform);const simulation=useWorkspaceStore(s=>s.simulation);
 return <><color attach="background" args={[platform==='naval'?'#0a1a24':'#101820']}/><ambientLight intensity={1}/><directionalLight position={[9,14,-8]} intensity={2.1} castShadow/><directionalLight position={[-8,7,10]} intensity={.75}/>
 {platform==='naval'?<><mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.35,0]} receiveShadow><planeGeometry args={[240,240]}/><meshStandardMaterial color="#123849" roughness={.42} metalness={.28}/></mesh><gridHelper args={[240,80,'#4b7888','#244b5b']} position={[0,-1.32,0]}/><NavalVessel onSelect={onSelect} wireframe={display==='wireframe'} simulation={simulation}/></>:<><gridHelper args={[100,100,'#526b7a','#344653']}/><axesHelper args={[5]}/><Fighter onSelect={onSelect} wireframe={display==='wireframe'} simulation={simulation}/></>}
 <CameraRig/></>;
}
export default function Scene({onSelect}:{onSelect:(n:string)=>void}){const camera=useWorkspaceStore(s=>s.camera);return <Canvas orthographic={camera==='orthographic'} dpr={[1,1.5]} shadows gl={{antialias:true,alpha:false,powerPreference:'high-performance'}} camera={{position:[16,11,-16],fov:42,near:.1,far:400,zoom:camera==='orthographic'?12:1}} onCreated={({gl})=>{gl.outputColorSpace=THREE.SRGBColorSpace}}><Suspense fallback={null}><World onSelect={onSelect}/></Suspense></Canvas>}
