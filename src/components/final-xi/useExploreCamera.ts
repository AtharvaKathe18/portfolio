"use client";
import {useCallback,useEffect,useMemo,useRef} from "react";
import {useThree} from "@react-three/fiber";
import {Euler,MathUtils,PerspectiveCamera,Quaternion} from "three";

import type {CameraCommand} from "./cameraCommand";
const limitPitch=(p:number)=>MathUtils.clamp(p,-Math.PI*.47,Math.PI*.47);
export function useExploreCamera(baseFov:number, gameplay=false){
 const {camera,gl,invalidate}=useThree();
 const target=useRef({yaw:0,pitch:0,fov:baseFov});
 const view=useRef({...target.current});
 const reduced=useRef(false);
 const euler=useMemo(()=>new Euler(0,0,0,"YXZ"),[]);
 const offset=useMemo(()=>new Quaternion(),[]);
 const reset=useCallback((immediate=false)=>{target.current={yaw:0,pitch:0,fov:baseFov};if(immediate)view.current={...target.current};invalidate();},[baseFov,invalidate]);
 useEffect(()=>{
  const el=gl.domElement,parent=el.parentElement??el;
  reduced.current=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const points=new Map<number,{x:number;y:number}>();
  let moved=0,suppressUntil=0,pinch=0;
  const zoom=(delta:number)=>{target.current.fov=MathUtils.clamp(target.current.fov+delta,22,82);invalidate();};
  const rotate=(x:number,y:number)=>{target.current.yaw-=x*.0045;target.current.pitch=limitPitch(target.current.pitch-y*.0045);invalidate();};
  const down=(e:PointerEvent)=>{
   if(e.pointerType!=="touch"&&(gameplay?!(e.button===2||e.altKey&&e.button===0):e.button!==0&&e.button!==2))return;
   if(!points.size){moved=0;pinch=0;}
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  const move=(e:PointerEvent)=>{
   const old=points.get(e.pointerId);if(!old)return;
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const dx=e.clientX-old.x,dy=e.clientY-old.y;moved+=Math.hypot(dx,dy);
   if(points.size>1){const [a,b]=[...points.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0)zoom((pinch-d)*.075);pinch=d;return;}
   if(moved>5)rotate(dx,dy);
  };
  const up=(e:PointerEvent)=>{if(!points.delete(e.pointerId))return;if(moved>5)suppressUntil=performance.now()+350;pinch=0;};
  const cancel=()=>{points.clear();pinch=0;};
  const click=(e:MouseEvent)=>{if(performance.now()<suppressUntil){e.stopImmediatePropagation();e.preventDefault();}};
  const wheel=(e:WheelEvent)=>{e.preventDefault();zoom(e.deltaY*(e.deltaMode===1?.8:e.deltaMode===2?8:.035));};
  const context=(e:MouseEvent)=>e.preventDefault();
  const command=(c:CameraCommand)=>{switch(c){case "in":zoom(-8);break;case "out":zoom(8);break;case "reset":reset();break;case "left":target.current.yaw+=.35;break;case "right":target.current.yaw-=.35;break;case "up":target.current.pitch=limitPitch(target.current.pitch+.25);break;case "down":target.current.pitch=limitPitch(target.current.pitch-.25);break;}invalidate();};
  const custom=(e:Event)=>command((e as CustomEvent<CameraCommand>).detail);
  const key=(e:KeyboardEvent)=>{
   if(e.target instanceof HTMLElement&&e.target.closest("input,textarea,select,button,[contenteditable]"))return;
   const keys:Record<string,CameraCommand>={"+":"in","=":"in","-":"out","r":"reset",ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
   if(!e.altKey&&!["+","=","-"].includes(e.key))return;
   const c=keys[e.key];if(c){e.preventDefault();e.stopImmediatePropagation();command(c);}
  };
  parent.addEventListener("pointerdown",down,true);window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);window.addEventListener("blur",cancel);
  parent.addEventListener("click",click,true);parent.addEventListener("wheel",wheel,{passive:false});parent.addEventListener("contextmenu",context);
  window.addEventListener("xi-camera",custom);window.addEventListener("keydown",key,true);
  return()=>{parent.removeEventListener("pointerdown",down,true);window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);window.removeEventListener("blur",cancel);parent.removeEventListener("click",click,true);parent.removeEventListener("wheel",wheel);parent.removeEventListener("contextmenu",context);window.removeEventListener("xi-camera",custom);window.removeEventListener("keydown",key,true);};
 },[gl,gameplay,reset,invalidate]);
 return {reset,apply:(dt:number)=>{
  const v=view.current,t=target.current,k=reduced.current?1:1-Math.exp(-Math.min(dt,.1)*12);
  v.yaw=MathUtils.lerp(v.yaw,t.yaw,k);v.pitch=MathUtils.lerp(v.pitch,t.pitch,k);v.fov=MathUtils.lerp(v.fov,t.fov,k);
  if(Math.abs(v.yaw-t.yaw)+Math.abs(v.pitch-t.pitch)>.0002||Math.abs(v.fov-t.fov)>.005)invalidate();
  camera.quaternion.multiply(offset.setFromEuler(euler.set(v.pitch,v.yaw,0,"YXZ")));
  if(camera instanceof PerspectiveCamera&&Math.abs(camera.fov-v.fov)>.005){camera.fov=v.fov;camera.updateProjectionMatrix();}
 }};
}
