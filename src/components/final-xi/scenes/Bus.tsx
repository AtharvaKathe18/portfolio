"use client";
import {TrackLights,PhotoFrame,EquipmentCase} from "./InteriorDetails";
import {ClubCrest} from "./FootballDecor";
import {Structure,Bevel,Strip,Label,Floor,Glass,BatchPart,Signboard} from "./architecture";
import {profile} from "../content";
import {useTexture,useCursor} from "@react-three/drei";
import {useFrame} from "@react-three/fiber";
import {useRef,useState,useMemo} from "react";
import {Group,MathUtils} from "three";

type V=[number,number,number];
function Seats(){
 const seats=useMemo(()=>{const p:V[]=[];for(const side of [-1,1])for(let i=0;i<8;i++){if(side===1&&i===7)continue;for(const x of [1.22,2.02])p.push([side*x,0,5.9-i*1.83]);}return p;},[]);
 const at=(x:number,y:number,z:number):V[]=>seats.map(p=>[p[0]+x,y,p[2]+z]);
 return <>
 <BatchPart positions={at(0,.22,0)} size={[.55,.44,.65]} color="#292d31" metal={.65} surface="metal"/>
 <BatchPart positions={at(0,.51,0)} size={[.81,.24,.84]} color="#24282b" surface="leather" rough={.42} radius={.11}/>
 <BatchPart positions={at(0,.96,.32)} size={[.83,.98,.21]} color="#282c30" surface="leather" rough={.4} radius={.105}/>
 <BatchPart positions={at(0,1.45,.33)} size={[.62,.31,.21]} color="#303337" surface="leather" rough={.38} radius={.09}/>
 <BatchPart positions={[...at(-.43,.75,.04),...at(.43,.75,.04)]} size={[.12,.13,.64]} color="#191d21" surface="leather" radius={.045}/>
 <BatchPart positions={at(0,.97,.438)} size={[.52,.28,.012]} color="#1d2428" metal={.3} shadow={false}/>
 <BatchPart positions={[...at(-.30,1,.20),...at(.30,1,.20)]} size={[.13,.76,.13]} color="#353c42" surface="leather" radius={.035}/>
 <BatchPart positions={[...at(-.31,.98,.274),...at(.31,.98,.274)]} size={[.009,.64,.009]} color="#97846b" shadow={false}/>
 <BatchPart positions={[...at(-.36,.53,-.24),...at(.36,.53,-.24)]} size={[.055,.07,.33]} color="#24262a" metal={.5}/>
 <BatchPart positions={at(0,1.45,.447)} size={[.14,.105,.012]} color="#bda677" surface="leather" radius={.004} shadow={false}/>
 <BatchPart positions={at(.15,.8,-.36)} size={[.14,.055,.12]} color="#844538" radius={.012} shadow={false}/>
 </>;
}
function ExitDoor({exiting,onExit}:{exiting:boolean;onExit?:()=>void}){
 const ref=useRef<Group>(null),[hover,setHover]=useState(false);useCursor(hover&&!exiting);
 useFrame((_,dt)=>{if(ref.current)ref.current.rotation.y=MathUtils.damp(ref.current.rotation.y,exiting?Math.PI*.58:0,6,dt);});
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
 <Signboard position={[2.22,2.27,-8.06]} rotation={[0,-Math.PI/2,0]} width={1.45} height={.24} size={.12} color="#b9e5b3">EXIT / STADIUM</Signboard>
 <Bevel position={[2.69,-.12,-8.06]} size={[.61,.23,1.65]} color="#4f5454" metal={.35} radius={.026}/>
 <Bevel position={[3.26,-.36,-8.06]} size={[.61,.22,1.65]} color="#4f5454" metal={.35} radius={.026}/>
 <Strip position={[2.98,0,-8.06]} size={[.04,.018,1.64]}/>
 <Strip position={[3.54,-.25,-8.06]} size={[.04,.018,1.64]}/>
 </group>;
}
export default function Bus({onOpen,exiting,onExit}:{onOpen:()=>void;exiting:boolean;onExit?:()=>void}){
 const photo=useTexture("/matchday/night-arena.webp");
 return <group>
 <Floor width={5} length={17} color="#303030" position={[0,-.02,-1]}/>
 <Structure position={[0,2.65,-1]} size={[5.15,.18,17]} color="#282a2c" />
 <Structure position={[0,1.35,-9.5]} size={[5.1,2.8,.16]} color="#20262b"/>
 <Structure position={[0,1.35,7.52]} size={[5.1,2.8,.18]} color="#292e32"/>
 <Bevel surface="leather" position={[0,1.27,7.38]} size={[4.4,1.62,.18]} color="#24272c" radius={.09}/>
 <Signboard position={[0,2.36,7.21]} rotation={[0,Math.PI,0]} width={2.45} height={.25} size={.145}>FINAL XI · TEAM TRANSPORT</Signboard>
 {Array.from({length:9},(_,i)=><group key={i}><Structure position={[0,2.51,6-i*1.78]} size={[.73,.07,.26]} color="#444850" metal={.3}/>{Array.from({length:6},(_,j)=><Structure key={j} position={[0,2.461,6-i*1.78-.1+j*.04]} size={[.59,.012,.012]} color="#121619"/>)}</group>)}
 {[ -1,1].map(side=><group key={side}>
 <Structure position={[side*2.48,.38,side===1?.19:-1]} size={[.16,.76,side===1?14.62:17]} color="#363533"/>{side===1&&<Structure position={[2.48,.38,-9.25]} size={[.16,.76,.5]} color="#363533"/>}
 <Structure position={[side*2.48,2.36,-1]} size={[.22,.47,17]} color="#353432"/>
 <Structure position={[side*2.02,2.13,side===1?.19:-1]} size={[.8,.1,side===1?14.62:16]} color="#303135" metal={.4}/>
 {Array.from({length:8},(_,i)=>{if(side===1&&i===7)return null;const z=5.85-i*1.83;return <group key={i}><Bevel position={[side*2.08,2.29,z]} size={[.71,.24,1.67]} color="#353b40" metal={.27} rough={.42} radius={.045}/><Structure position={[side*1.704,2.25,z]} size={[.035,.07,.29]} color="#9a9e9b" metal={.75}/></group>})}
 <Strip position={[side*1.63,2.5,-1]} size={[.055,.035,16.4]}/>
 {Array.from({length:8},(_,i)=>{const z=5.9-i*1.83;if(side===1&&i===7)return null;return <group key={i}>
 <Structure position={[side*2.48,1.47,z-.92]} size={[.18,1.55,.15]} color="#292b2f" metal={.3}/>
 <mesh position={[side*2.59,1.48,z]} rotation={[0,-side*Math.PI/2,0]}><planeGeometry args={[1.68,1.42]}/><meshBasicMaterial map={photo} color="#8f9eb3"/></mesh>
 <Glass position={[side*2.45,1.48,z]} rotation={[0,-side*Math.PI/2,0]} scale={[1.68,1.42,1]}/>

 </group>})}
 </group>)}
 <Seats/><ExitDoor exiting={exiting} onExit={onExit}/>
 <Floor width={10} length={12} color="#333d43" position={[7.5,-.6,-8.1]}/>
 <Structure position={[9.6,1.9,-8.1]} size={[.3,4.8,12]} color="#34404a"/>
 <Structure position={[9.36,1.32,-8.1]} size={[.15,3.65,4.0]} color="#142630" metal={.28}/>
 <Strip position={[9.2,3.05,-8.1]} size={[.08,.07,3.8]} color="#cddbe1"/>
 <Signboard position={[9.10,2.68,-8.1]} rotation={[0,-Math.PI/2,0]} width={3.8} height={.44} size={.24}>THE FINAL XI · PLAYER ENTRANCE</Signboard>
 {[-10.5,-5.7].map(z=><group key={z}><Structure position={[8.8,1.8,z]} size={[.45,4.4,.45]} color="#6d777a" metal={.2}/><Strip position={[8.54,2,z]} size={[.05,3.8,.07]}/></group>)}
 <Structure position={[6.8,3.8,-8.1]} size={[5.4,.2,6.1]} color="#464c51" metal={.35}/>
 <pointLight position={[7.0,3.4,-8.1]} color="#bcd9f5" intensity={20} distance={10}/>
 <Structure position={[0,.01,-1]} size={[1.05,.035,17]} color="#1b1c1d"/>
 <Strip position={[-.58,.02,-1]} size={[.024,.012,16.6]} color="#ad9b73"/>
 <Strip position={[.58,.02,-1]} size={[.024,.012,16.6]} color="#ad9b73"/>
 <Signboard position={[0,2.34,-8.83]} width={2.36} height={.32} size={.23}>THE FINAL XI</Signboard>
 <group position={[0,1.46,-8.95]} onClick={onOpen}>
 <Bevel position={[0,0,0]} size={[2.1,1.36,.13]} color="#111c25" metal={.25}/><Bevel position={[0,0,.045]} size={[2.0,1.25,.055]} color="#182d3b" metal={.25} radius={.026}/>
 <Label position={[0,.45,.077]} size={.12} width={1.95} maxHeight={.17} maxLines={1} color="#d7b877">PLAYER ID</Label>
 <Label position={[0,.13,.077]} size={.25} width={1.95} maxHeight={.28} maxLines={1}>{profile.name}</Label>
 <Label position={[0,-.18,.077]} size={.12} width={1.95} maxHeight={.17} maxLines={1}>B.Tech CSE · 2028</Label>
 <Label position={[0,-.43,.077]} size={.10} color="#b3c1c7" width={1.95} maxHeight={.18} maxLines={2}>Software engineering · C++ · Cloud</Label>
 </group>
 <Signboard position={[1.78,2.16,-9.33]} width={.85} height={.23} size={.13} color="#b9e5b3">EXIT</Signboard>
 <pointLight position={[1.7,2.25,-7.8]} color="#d0e7e6" intensity={5} distance={4}/>
 <pointLight position={[0,2.2,-7]} color="#ffa95e" intensity={13} distance={8}/>
 <ClubCrest position={[0,1.68,7.20]} rotation={[0,Math.PI,0]} scale={.74}/>
 <TrackLights width={3.8} length={14.5} y={2.43} z={-.9} rows={8}/>
 <PhotoFrame position={[-1.65,1.40,-9.24]} width={.92} height={.55}/><EquipmentCase position={[-1.45,0,-8.1]} scale={.65}/>
 <pointLight position={[0,2.2,2]} color="#eacfa4" intensity={14} distance={9}/>
 </group>;
}
