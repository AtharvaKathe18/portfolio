"use client";

import {useEffect,useRef,useState,type MutableRefObject,type PointerEvent} from "react";
import {ChevronUp,ChevronDown,ChevronLeft,ChevronRight,Zap} from "lucide-react";
import {joystickVector,neutralTouch,type TouchMovement} from "./touch-movement";

export default function TouchJoystick({movement,disabled}:{movement:MutableRefObject<TouchMovement>;disabled:boolean}){
 const pointer=useRef<number|null>(null),knob=useRef<HTMLSpanElement>(null);
 const [sprinting,setSprinting]=useState(false);
 const reset=()=>{pointer.current=null;movement.current.x=0;movement.current.z=0;if(knob.current)knob.current.style.transform="translate(-50%,-50%)";};
 useEffect(()=>{
  const clear=()=>{pointer.current=null;movement.current=neutralTouch();if(knob.current)knob.current.style.transform="translate(-50%,-50%)";setSprinting(false);};
  if(disabled)clear();
  const visibility=()=>{if(document.hidden)clear();};
  window.addEventListener("blur",clear);document.addEventListener("visibilitychange",visibility);
  return()=>{window.removeEventListener("blur",clear);document.removeEventListener("visibilitychange",visibility);movement.current=neutralTouch();};
 },[disabled,movement]);
 const update=(event:PointerEvent<HTMLDivElement>)=>{
  const box=event.currentTarget.getBoundingClientRect(),radius=Math.min(box.width,box.height)*.32;
  const v=joystickVector(event.clientX-box.left-box.width/2,event.clientY-box.top-box.height/2,radius);
  movement.current.x=v.x;movement.current.z=v.z;
  if(knob.current)knob.current.style.transform=`translate(calc(-50% + ${v.knobX}px),calc(-50% + ${v.knobY}px))`;
 };
 return <div className="xi-joystick-controls" data-match-aim aria-label="Dribbling controls">
  <div className="xi-joystick" role="group" aria-label="Drag joystick to move in any direction" aria-disabled={disabled}
   onPointerDown={e=>{if(disabled||pointer.current!==null||(e.pointerType==="mouse"&&e.button!==0))return;e.preventDefault();e.stopPropagation();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);update(e);}}
   onPointerMove={e=>{if(!disabled&&pointer.current===e.pointerId){e.preventDefault();update(e);}}}
   onPointerUp={e=>{if(pointer.current===e.pointerId)reset();}}
   onPointerCancel={e=>{if(pointer.current===e.pointerId)reset();}}
   onLostPointerCapture={e=>{if(pointer.current===e.pointerId)reset();}}>
   <ChevronUp className="xi-stick-up" size={18}/><ChevronDown className="xi-stick-down" size={18}/><ChevronLeft className="xi-stick-left" size={18}/><ChevronRight className="xi-stick-right" size={18}/>
   <span ref={knob} className="xi-stick-knob"/>
  </div>
  <button type="button" className="xi-sprint" disabled={disabled} aria-pressed={sprinting} onClick={()=>{const next=!movement.current.sprint;movement.current.sprint=next;setSprinting(next);}}><Zap size={16}/> Sprint {sprinting?"ON":"OFF"}</button>
 </div>;
}
