import { create } from 'zustand';
export type View='iso'|'top'|'bottom'|'front'|'back'|'left'|'right';
export type CameraMode='perspective'|'orthographic';
export type DisplayMode='solid'|'wireframe';
export type Platform='aircraft'|'vessel'|'uav'|'usv';
type State={view:View;camera:CameraMode;display:DisplayMode;platform:Platform;simulation:boolean;night:boolean;setView:(v:View)=>void;setCamera:(v:CameraMode)=>void;setDisplay:(v:DisplayMode)=>void;setPlatform:(v:Platform)=>void;setSimulation:(v:boolean)=>void;setNight:(v:boolean)=>void};
export const useWorkspaceStore=create<State>(set=>({view:'iso',camera:'perspective',display:'solid',platform:'aircraft',simulation:false,night:false,setView:view=>set({view}),setCamera:camera=>set({camera}),setDisplay:display=>set({display}),setPlatform:platform=>set({platform,view:'iso'}),setSimulation:simulation=>set({simulation}),setNight:night=>set({night})}));
