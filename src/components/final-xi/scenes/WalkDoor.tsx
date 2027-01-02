"use client";
import {useFrame} from "@react-three/fiber";
import {useRef} from "react";
import {Group,MathUtils} from "three";
import {Structure,Strip,Signboard} from "./architecture";
type V=[number,number,number];
/** A paired sliding door. The dark vestibule beyond the threshold is real 3D geometry. */
export default function WalkDoor({position,rotation=0,open,label}:{position:V;rotation?:number;open:boolean;label:string}){
 const left=useRef<Group>(null),right=useRef<Group>(null);
 useFrame((_,dt)=>{const step=Math.min(dt,.1);if(left.current)left.current.position.x=MathUtils.damp(left.current.position.x,open?-1.13:0,5,step);if(right.current)right.current.position.x=MathUtils.damp(right.current.position.x,open?1.13:0,5,step);});
 return <group position={position} rotation={[0,rotation,0]}>
  <Structure position={[0,1.5,-1.32]} size={[3.1,3,.12]} color="#10181c"/>
  {[-1,1].map(v=><Structure key={v} position={[v*1.45,1.5,-.68]} size={[.13,3,1.4]} color="#303a3e"/>)}
  <Structure position={[0,.005,-.65]} size={[3,.02,1.4]} color="#394249"/>
  <Structure position={[0,3,-.65]} size={[3,.12,1.4]} color="#242e33"/>
  <Strip position={[0,2.86,-.75]} size={[1.8,.045,.09]} color="#e4d9c1"/>
  <Structure position={[-1.18,1.45,.05]} size={[.14,2.9,.24]} color="#8e928c" metal={.65}/>
  <Structure position={[1.18,1.45,.05]} size={[.14,2.9,.24]} color="#8e928c" metal={.65}/>
  <Structure position={[0,2.91,.05]} size={[2.5,.16,.26]} color="#8e928c" metal={.65}/>
  <group ref={left}><Structure position={[-.555,1.42,0]} size={[1.10,2.82,.09]} color="#34464d" metal={.36}/><Structure position={[-.10,1.36,.065]} size={[.045,.34,.06]} color="#c3b8a5" metal={.75}/><Structure position={[-.55,1.92,.06]} size={[.58,.68,.025]} color="#17252e" metal={.45}/></group>
  <group ref={right}><Structure position={[.555,1.42,0]} size={[1.10,2.82,.09]} color="#34464d" metal={.36}/><Structure position={[.10,1.36,.065]} size={[.045,.34,.06]} color="#c3b8a5" metal={.75}/><Structure position={[.55,1.92,.06]} size={[.58,.68,.025]} color="#17252e" metal={.45}/></group>
  <Signboard position={[0,3.17,.10]} width={2.7} height={.30} size={.19}>{label}</Signboard>
 </group>;
}
