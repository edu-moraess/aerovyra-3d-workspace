import{create}from'zustand';
export type View='iso'|'top'|'bottom'|'front'|'back'|'left'|'right';
export type CameraMode='perspective'|'orthographic';
export type DisplayMode='solid'|'wireframe';
type State={view:View;camera:CameraMode;display:DisplayMode;setView:(v:View)=>void;setCamera:(v:CameraMode)=>void;setDisplay:(v:DisplayMode)=>void};
export const useWorkspaceStore=create<State>(set=>({view:'iso',camera:'perspective',display:'solid',setView:view=>set({view}),setCamera:camera=>set({camera}),setDisplay:display=>set({display})}));