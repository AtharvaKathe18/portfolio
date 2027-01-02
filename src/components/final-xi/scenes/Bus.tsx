"use client";
import {PhotoFrame,EquipmentCase} from "./InteriorDetails";
import {ClubCrest} from "./FootballDecor";
import {Structure,Bevel,Strip,Label,Floor,Glass,Signboard} from "./architecture";
import {profile} from "../content";
import {useCursor,useGLTF} from "@react-three/drei";
import {useFrame,useThree} from "@react-three/fiber";
import {useRef,useState,useMemo,useEffect} from "react";
import {Group,MathUtils,Mesh,MeshStandardMaterial} from "three";
import CoachSeatCushions from "./CoachSeatCushions";
import CoachHeadrests from "./CoachHeadrests";
import CoachCabinFinishes from "./CoachCabinFinishes";

const CABIN_MODEL="/matchday/coach-cabin-v1.glb";
function CoachCabin(){
 const {scene}=useGLTF(CABIN_MODEL,false,false);
 const {cabin,materials}=useMemo(()=>{
  const copy=scene.clone(true),materials=new Map<MeshStandardMaterial,MeshStandardMaterial>();
  const palette:Record<string,string>={
   "Warm ivory moulded ceiling":"#e3d9c7","Luggage bin satin taupe":"#8b8172",
   "Warm anthracite moulded trim":"#273a46","Textured lower trim":"#4d6069",
   "Transit rubber floor":"#293238","Woven dark aisle carpet":"#253d49",
   "Anodised champagne rail":"#b5a17d","EPDM window gasket":"#182127",
  };
  const finish=(source:MeshStandardMaterial)=>{
   const previous=materials.get(source);if(previous)return previous;
   const m=source.clone(),color=palette[m.name];if(color)m.color.set(color);
   if(m.name.includes("light strip"))m.emissiveIntensity=1.7;
   materials.set(source,m);return m;
  };
  copy.traverse(node=>{
   if(node instanceof Mesh){
    node.receiveShadow=true;node.castShadow=true;
    if(Array.isArray(node.material))node.material=node.material.map(m=>m instanceof MeshStandardMaterial?finish(m):m);
    else if(node.material instanceof MeshStandardMaterial)node.material=finish(node.material);
   }
  });
  return {cabin:copy,materials};
 },[scene]);
 useEffect(()=>()=>materials.forEach(m=>m.dispose()),[materials]);
 return <primitive object={cabin} dispose={null}/>;
}
type V=[number,number,number];
function Seats(){
 // Same four-abreast coach layout and aisle as before. The authored seat
 // contains its own upholstery, shell, armrests, belts and floor mounting.
 const seats=useMemo<V[]>(()=>{
  const result:V[]=[];
  for(const side of [-1,1])for(let row=0;row<8;row++){
   if(side===1&&row===7)continue;
   const x=side*1.62,z=5.9-row*1.83;
   result.push([x-.40,0,z],[x+.40,0,z]);
  }
  return result;
 },[]);
 return <><CoachSeatCushions positions={seats}/><CoachHeadrests positions={seats}/></>;
}
function ExitDoor({exiting,open,onExit}:{exiting:boolean;open:boolean;onExit?:()=>void}){
 const ref=useRef<Group>(null),[hover,setHover]=useState(false);const invalidate=useThree(s=>s.invalidate);useCursor(hover&&!exiting);
 useEffect(()=>{invalidate();},[open,invalidate]);
 useFrame((_,dt)=>{const door=ref.current;if(!door)return;const target=open?Math.PI*.58:0;door.rotation.y=MathUtils.damp(door.rotation.y,target,6,Math.min(dt,.1));if(Math.abs(door.rotation.y-target)>.001)invalidate();else door.rotation.y=target;});
 return <group>
 <group position={[2.44,1.29,-8.89]} ref={ref} onClick={e=>{e.stopPropagation();if(!exiting)onExit?.();}} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)}>
 <Bevel position={[0,-.53,.84]} size={[.12,1.30,1.68]} color={hover?"#65553a":"#303d43"} radius={.025} metal={.4}/>
 <Structure position={[0,.72,.84]} size={[.12,.07,1.68]} color="#4d555c" metal={.65}/>
 <Structure position={[0,.18,.05]} size={[.13,1.12,.10]} color="#30383e" metal={.5}/>
 <Structure position={[0,.18,1.63]} size={[.13,1.12,.10]} color="#30383e" metal={.5}/>
 <Glass position={[0,.18,.84]} rotation={[0,Math.PI/2,0]} scale={[1.49,1.05,1]}/>
 <Bevel position={[-.085,-.13,1.42]} size={[.09,.32,.09]} color="#d2b47c" metal={.8} radius={.02}/>
 <Signboard position={[-.095,-.45,.84]} rotation={[0,-Math.PI/2,0]} width={1.22} height={.25} size={.13}>PUSH TO EXIT</Signboard>
 </group>
 <Structure position={[2.47,1.28,-8.98]} size={[.22,2.56,.16]} color="#30363c" metal={.48}/>
 <Structure position={[2.47,1.28,-7.13]} size={[.22,2.56,.16]} color="#30363c" metal={.48}/>
 <Strip position={[2.32,2.45,-8.06]} size={[.055,.055,1.68]} color={hover?"#f8d88d":"#b9e5b3"}/>
 <Signboard position={[2.22,2.27,-8.06]} rotation={[0,-Math.PI/2,0]} width={1.45} height={.24} size={.12} color="#b9e5b3">STADIUM EXIT</Signboard>
 <Bevel position={[2.69,-.12,-8.06]} size={[.61,.23,1.65]} color="#4f5454" metal={.35} radius={.026}/>
 <Bevel position={[3.26,-.36,-8.06]} size={[.61,.22,1.65]} color="#4f5454" metal={.35} radius={.026}/>
 <Strip position={[2.98,0,-8.06]} size={[.04,.018,1.64]}/>
 <Strip position={[3.54,-.25,-8.06]} size={[.04,.018,1.64]}/>
 </group>;
}
export default function Bus({onOpen,exiting,doorOpen=false,connected=false,onExit}:{onOpen:()=>void;exiting:boolean;doorOpen?:boolean;connected?:boolean;onExit?:()=>void}){
 return <group scale={[.66,1,.85]}>
 <CoachCabin/>
 <CoachCabinFinishes/>
 {[-1,1].map(side=><group key={side}>{Array.from({length:8},(_,i)=>side===1&&i===7?null:<mesh key={i} position={[side*2.43,1.50,5.9-i*1.83]} rotation={[0,-side*Math.PI/2,0]}><planeGeometry args={[1.57,1.28]}/><meshBasicMaterial color="#a9c7da" transparent opacity={.075} depthWrite={false}/></mesh>)}</group>)}
 <Signboard position={[0,2.36,7.21]} rotation={[0,Math.PI,0]} width={2.45} height={.25} size={.145}>FINAL XI · TEAM TRANSPORT</Signboard>
 {/* Actual stadium service concourse outside the coach, visible with parallax
 through the windows rather than a repeating picture of the inside of a stadium. */}
 <Floor width={34} length={28} color="#555851" position={[0,-.62,-1]}/>
 {[-1,1].map(side=>{
 // On the entrance side, leave an actual opening for the connected corridor
 // rather than letting the bus concourse wall cross the next room.
 const passage=connected&&side===1,length=passage?13.6:25,z=passage?5.7:0;
 return <group key={side} position={[side*16,0,-1]}>
 <Structure position={[0,3.2,z]} size={[.55,8,length]} color="#353d43"/>
 <Structure position={[-side*.42,2.1,z]} size={[.20,3.6,length]} color="#404b52" metal={.18}/>
 {Array.from({length:10},(_,i)=>passage&&i<5?null:<group key={i} position={[0,0,-10.8+i*2.4]}>
 <Structure position={[-side*.68,3.2,0]} size={[.7,8,.30]} color="#5c6265"/>
 <Structure position={[-side*.59,4.8,1.12]} size={[.14,2.4,2.04]} color="#263239" metal={.16}/>
 <Strip position={[-side*.76,3.35,1.1]} size={[.13,.07,1.8]} color="#edf1ea"/>
 </group>)}
 <Structure position={[-side*1.5,4.1,z]} size={[3.5,.20,length]} color="#6c7377" metal={.30}/>
 </group>;})}
 <Seats/><ExitDoor exiting={exiting} open={doorOpen} onExit={onExit}/>
 <Floor width={10} length={12} color="#333d43" position={[7.5,-.6,-8.1]}/>
 {!connected&&<>
 <Structure position={[9.6,1.9,-8.1]} size={[.3,4.8,12]} color="#34404a"/>
 <Structure position={[9.36,1.32,-8.1]} size={[.15,3.65,4.0]} color="#142630" metal={.28}/>
 <Strip position={[9.2,3.05,-8.1]} size={[.08,.07,3.8]} color="#cddbe1"/>
 <Signboard position={[9.10,2.68,-8.1]} rotation={[0,-Math.PI/2,0]} width={3.8} height={.44} size={.24}>STADIUM ENTRANCE</Signboard>
 {[-10.5,-5.7].map(z=><group key={z}><Structure position={[8.8,1.8,z]} size={[.45,4.4,.45]} color="#6d777a" metal={.2}/><Strip position={[8.54,2,z]} size={[.05,3.8,.07]}/></group>)}
 <Structure position={[6.8,3.8,-8.1]} size={[5.4,.2,6.1]} color="#464c51" metal={.35}/>
 </>}
 <pointLight position={[7.0,3.4,-8.1]} color="#bcd9f5" intensity={20} distance={10}/>
 <Signboard position={[0,2.34,-8.83]} width={2.36} height={.32} size={.23}>THE FINAL XI</Signboard>
 <group position={[0,1.46,-8.95]} onClick={onOpen}>
 <Bevel position={[0,0,0]} size={[2.1,1.36,.13]} color="#111c25" metal={.25}/><Bevel position={[0,0,.045]} size={[2.0,1.25,.055]} color="#182d3b" metal={.25} radius={.026}/>
 <Label position={[0,.45,.077]} size={.12} width={1.95} maxHeight={.17} maxLines={1} color="#d7b877">PLAYER ID</Label>
 <Label position={[0,.13,.077]} size={.25} width={1.95} maxHeight={.28} maxLines={1}>{profile.name}</Label>
 <Label position={[0,-.18,.077]} size={.12} width={1.95} maxHeight={.17} maxLines={1}>B.Tech CSE · 2028</Label>
 <Label position={[0,-.43,.077]} size={.10} color="#b3c1c7" width={1.95} maxHeight={.18} maxLines={2}>Software engineering · C++ · Cloud</Label>
 </group>
 <Signboard position={[1.78,2.16,-9.33]} width={.85} height={.23} size={.13} color="#b9e5b3">EXIT</Signboard>
 <pointLight position={[0,2.2,-6.6]} color="#fff0d9" intensity={6.5} distance={9}/>
 <ClubCrest position={[0,1.68,7.20]} rotation={[0,Math.PI,0]} scale={.74}/>
 <PhotoFrame position={[-1.65,1.40,-9.24]} width={.92} height={.55}/><EquipmentCase position={[-1.45,0,-8.1]} scale={.65}/>
 <pointLight position={[0,2.2,3.3]} color="#fff0d9" intensity={7.2} distance={11}/>
 <pointLight position={[0,2.19,-1.6]} color="#fff0d9" intensity={6.2} distance={8}/>
 </group>;
}
