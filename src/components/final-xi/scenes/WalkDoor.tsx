"use client";
import {useFrame,useThree} from "@react-three/fiber";
import {useEffect,useRef} from "react";
import {Group,MathUtils} from "three";
import {Structure,Strip,Signboard,Label} from "./architecture";
type V=[number,number,number];
/** Real threshold, twin hinged leaves, handles, and room names on both sides. */
export default function WalkDoor({position,rotation=0,open,label,arrivalLabel,through=false,exteriorHandles=false}:{position:V;rotation?:number;open:boolean;label:string;arrivalLabel?:string;through?:boolean;exteriorHandles?:boolean}){
 const left=useRef<Group>(null),right=useRef<Group>(null),initial=useRef(open);
 const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>{invalidate();},[open,invalidate]);
 useFrame((_,dt)=>{const step=Math.min(dt,.1),angle=open?1.48:0;if(left.current){left.current.rotation.y=MathUtils.damp(left.current.rotation.y,angle,6,step);if(Math.abs(left.current.rotation.y-angle)>.001)invalidate();}if(right.current){right.current.rotation.y=MathUtils.damp(right.current.rotation.y,-angle,6,step);if(Math.abs(right.current.rotation.y+angle)>.001)invalidate();}});
 return <group position={position} rotation={[0,rotation,0]}>
  {through&&<Structure position={[0,-.026,-.24]} size={[2.30,.05,.70]} color="#394249"/>}
 {!through&&<><Structure position={[0,1.5,-2.55]} size={[3.1,3.4,.12]} color="#182329"/>
  {[-1,1].map(v=><Structure key={v} position={[v*1.47,1.65,-1.28]} size={[.13,3.3,2.56]} color="#303a3e"/>)}
  <Structure position={[0,.005,-1.28]} size={[3,.02,2.56]} color="#394249"/>
  <Structure position={[0,3.33,-1.28]} size={[3,.12,2.56]} color="#242e33"/>
  <Strip position={[0,3.21,-1.65]} size={[1.8,.045,.09]} color="#e4d9c1"/></>}
  <Structure position={[-1.18,1.45,.05]} size={[.14,2.9,.24]} color="#8e928c" metal={.65}/>
  <Structure position={[1.18,1.45,.05]} size={[.14,2.9,.24]} color="#8e928c" metal={.65}/>
  <Structure position={[0,2.91,.05]} size={[2.5,.16,.26]} color="#8e928c" metal={.65}/>
  <group position={[-1.11,0,0]} ref={left} rotation={[0,initial.current?1.48:0,0]}>
   <Structure position={[.55,1.42,0]} size={[1.10,2.82,.09]} color="#34464d" metal={.36}/>
   <Structure position={[.99,1.36,.08]} size={[.065,.34,.08]} color="#c3b8a5" metal={.75}/>
   {exteriorHandles&&<Structure position={[.99,1.36,-.095]} size={[.065,.40,.12]} color="#bfc7c3" metal={.75}/>}
   <Structure position={[.55,1.92,.06]} size={[.58,.68,.025]} color="#17252e" metal={.45}/>
   <Label position={[.55,1.92,.08]} width={.52} size={.12} maxLines={1}>PUSH</Label>
  </group>
  <group position={[1.11,0,0]} ref={right} rotation={[0,initial.current?-1.48:0,0]}>
   <Structure position={[-.55,1.42,0]} size={[1.10,2.82,.09]} color="#34464d" metal={.36}/>
   <Structure position={[-.99,1.36,.08]} size={[.065,.34,.08]} color="#c3b8a5" metal={.75}/>
   {exteriorHandles&&<Structure position={[-.99,1.36,-.095]} size={[.065,.40,.12]} color="#bfc7c3" metal={.75}/>}
   <Structure position={[-.55,1.92,.06]} size={[.58,.68,.025]} color="#17252e" metal={.45}/>
   <Label position={[-.55,1.92,.08]} width={.52} size={.12} maxLines={1}>PUSH</Label>
  </group>
  <Signboard position={[0,3.15,.14]} width={2.72} height={.32} size={.20}>{label}</Signboard>
  {arrivalLabel&&<Signboard position={[0,3.15,-.18]} rotation={[0,Math.PI,0]} width={2.72} height={.32} size={.20}>{arrivalLabel}</Signboard>}
 </group>;
}
