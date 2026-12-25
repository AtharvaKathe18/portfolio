"use client";
import {useFrame} from "@react-three/fiber";
import {useRef,useState} from "react";
import {Group,MathUtils,Mesh} from "three";
import {useCursor,useGLTF} from "@react-three/drei";
import {Floor,Structure,Bevel,Label,Strip} from "./architecture";
import {lockers,type ProjectEntry} from "../content";
export function lockerPosition(i:number):[number,number,number]{return [(i-(lockers.length-1)/2)*2.65,1.48,-3.25];}
function Locker({project,index,active,onSelect}:{project:ProjectEntry;index:number;active:boolean;onSelect:()=>void}){
 const door=useRef<Group>(null),[hover,setHover]=useState(false);useCursor(hover);
 const {scene}=useGLTF("/matchday/athlete.glb");const jersey=scene.getObjectByName("Jersey");
 useFrame((_,dt)=>{if(door.current)door.current.rotation.y=MathUtils.damp(door.current.rotation.y,active?-1.15:0,5,dt)});
 return <group position={lockerPosition(index)} onClick={e=>{e.stopPropagation();onSelect()}} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)}>
 <Structure position={[0,0,-.37]} size={[2.47,2.87,.13]} color="#252628"/>
 {[-1,1].map(s=><Structure key={s} position={[s*1.2,0,0]} size={[.14,2.88,.90]} color="#6e5237"/>)}
 <Structure position={[0,1.4,0]} size={[2.47,.12,.9]} color="#795c3e"/>
 <Structure position={[0,-1.39,0]} size={[2.47,.16,.9]} color="#795c3e"/>
 <Strip position={[0,1.31,.03]} size={[2.14,.025,.08]} color={active||hover?"#ffe1a6":"#b49f78"}/>
 <Structure position={[0,.95,0]} size={[2.26,.06,.72]} color="#41392e"/>
 <mesh position={[0,.90,-.14]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.018,.018,1.9,16]}/><meshStandardMaterial color="#bda77a" metalness={.8} roughness={.25}/></mesh>
 {jersey instanceof Mesh&&<mesh geometry={jersey.geometry} position={[0,-.75,-.13]} scale={[1.12,1.12,1.12]} castShadow receiveShadow><meshStandardMaterial color={index%2?"#bfc5c2":"#eee7d9"} roughness={.8}/></mesh>}
 <Label position={[0,.69,.07]} size={.105} width={.6} color="#303e49">XI</Label>
 <Bevel position={[0,-.65,-.12]} size={[1.83,.75,.17]} color="#132734" metal={.25}/>
 <Label position={[0,-.45,-.02]} size={.15} width={1.7}>{project.title}</Label><Label position={[0,-.85,-.02]} size={.09} width={1.7} color="#cbb686">{project.tech.slice(0,3).join(" · ")}</Label>
 <group ref={door} position={[-1.18,0,.49]}>
 <Bevel position={[1.16,0,0]} size={[2.30,2.77,.115]} color="#55422d" rough={.42} radius={.035}/>
 {Array.from({length:8},(_,i)=><Structure key={i} position={[1.16,1.08-i*.09,.071]} size={[1.45,.025,.017]} color="#241f1c" />)}
 <Structure position={[2.08,-.05,.095]} size={[.045,.39,.06]} color="#c5aa76" metal={.8}/>
 <Label position={[1.16,.20,.077]} size={.28} color="#d8bb80">{String(index+1).padStart(2,"0")}</Label>
 <Label position={[1.16,-.25,.077]} size={.15} width={1.95}>{project.title}</Label>
 </group>
 <Bevel position={[0,-1.25,1.03]} size={[2.38,.18,1.13]} color="#6f5239" radius={.04}/>
 <Structure position={[0,-1.39,1.15]} size={[2.25,.26,.74]} color="#39302a"/>
 </group>;
}
export default function LockerRoom({selected,onSelect}:{selected:string|null;onSelect:(id:string)=>void}){
 return <group><Floor width={14} length={14} color="#4f504b"/>
 <Structure position={[0,1.9,7]} size={[14,3.8,.22]} color="#35393c"/>
 {Array.from({length:14},(_,i)=><Structure key={i} surface="wood" position={[-6.5+i,1.9,6.86]} size={[.10,3.65,.11]} color="#796246"/>)}
 <Strip position={[0,3.58,6.75]} size={[13,.04,.05]}/>
 <Bevel position={[-3.7,.49,6.2]} size={[2.5,.19,.65]} color="#6e5039" radius={.06}/>
 <Bevel position={[3.7,.49,6.2]} size={[2.5,.19,.65]} color="#6e5039" radius={.06}/>
 <Structure position={[0,3.8,0]} size={[14,.19,14]} color="#25292c"/><Structure position={[0,1.9,-4.05]} size={[14,3.8,.18]} color="#393c3c"/>
 {[-1,1].map(side=><group key={side}><Structure position={[side*6.95,1.9,0]} size={[.2,3.8,14]} color="#363839"/><Strip position={[side*6.83,3.57,0]} size={[.045,.055,13]}/></group>)}
 {[-1,1].map(side=><group key={side}>{Array.from({length:11},(_,i)=><Structure key={i} position={[side*6.82,1.9,-5.7+i*1.12]} size={[.06,3.55,.06]} color="#65615a" metal={.36}/>)}<Structure position={[side*6.80,.17,0]} size={[.12,.34,13.7]} color="#262a2c" metal={.4}/></group>)}
 <Label position={[0,3.42,-3.92]} size={.24} color="#d2b77c">FIRST TEAM · PROJECT LOCKERS</Label>
 {lockers.map((p,i)=><Locker key={p.id} project={p} index={i} active={selected===p.id} onSelect={()=>onSelect(p.id)}/>)}
 <Bevel position={[0,.47,2.9]} size={[7.8,.18,1.05]} color="#756045" radius={.065}/>
 {[-3,0,3].map(x=><Structure key={x} position={[x,.20,2.9]} size={[.15,.4,.78]} color="#22272a" metal={.5}/>)}
 <Strip position={[0,3.65,1.8]} size={[10,.045,.09]}/><Strip position={[0,3.65,-2.3]} size={[10,.045,.09]}/>
 <pointLight position={[0,3.4,3]} color="#eddfbf" intensity={34} distance={14}/>
 <pointLight position={[0,3.35,-2.7]} color="#e9cda5" intensity={24} distance={12}/>
 </group>
}
