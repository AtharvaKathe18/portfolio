"use client";
import {TrackLights,CeilingBaffles,FloorRunner,PhotoFrame,BallStand} from "./InteriorDetails";
import {ClubCrest,Pennant,Scarf,FramedKit} from "./FootballDecor";
import {useMemo,useEffect,useState} from "react";
import {LatheGeometry,Vector2} from "three";
import {useCursor} from "@react-three/drei";
import {Structure,Strip,Label,Floor,Glass,Bevel} from "./architecture";
import {trophies,type TrophyEntry} from "../content";
export function trophyPosition(i:number):[number,number,number]{const cols=Math.ceil(trophies.length/2);return [(i%cols-(cols-1)/2)*2.03,i<cols?.8:2.59,-3.1];}
function Sculpture({index,active}:{index:number;active:boolean}){
 const metal=["#d2af65","#c6cbd0","#b88650","#e0cf9b"][index%4];
 const shape=index%5,scale=.92+(index%3)*.09;
 const geo=useMemo(()=>{const points:Vector2[]=[],n=24;for(let i=0;i<=n;i++){const t=i/n;const profile=shape===0?.09+.22*Math.pow(t,2):shape===1?.045+.18*Math.sin(Math.PI*t)*Math.sin(Math.PI*t):shape===2?.09+.15*Math.sin(Math.PI*t)+.12*t:shape===3?.08+.18*Math.pow(t,.6):.035+.23*Math.pow(Math.sin(t*Math.PI*.5),2);points.push(new Vector2(profile,t*.54));}return new LatheGeometry(points,48);},[shape]);
 useEffect(()=>()=>geo.dispose(),[geo]);
 return <group scale={scale}>
 <Bevel position={[0,.08,0]} size={[.46,.15,.46]} color="#1b2026" metal={.25} radius={.025}/>
 <mesh position={[0,.2,0]} castShadow><cylinderGeometry args={[.07,.12,.22,32]}/><meshStandardMaterial color={metal} metalness={.9} roughness={.19}/></mesh>
 <mesh position={[0,.30,0]} geometry={geo} castShadow><meshStandardMaterial color={metal} metalness={.91} roughness={active?.12:.23} side={2}/></mesh>
 {shape%2===0?[-1,1].map(side=><mesh key={side} position={[side*.25,.64,0]} rotation={[0,0,side*.28]} castShadow><torusGeometry args={[.15,.026,12,36,Math.PI*1.8]}/><meshStandardMaterial color={metal} metalness={.9} roughness={.18}/></mesh>):<mesh position={[0,.88,0]} rotation={[0,.5,0]} castShadow><icosahedronGeometry args={[.15,shape===1?1:0]}/><meshStandardMaterial color={metal} metalness={.85} roughness={.13}/></mesh>}
 {shape===4&&<mesh position={[0,.83,0]} castShadow><sphereGeometry args={[.16,28,18]}/><meshStandardMaterial color={metal} metalness={.95} roughness={.15}/></mesh>}
 </group>
}
function Exhibit({item,index,active,discovered,onSelect}:{item:TrophyEntry;index:number;active:boolean;discovered:boolean;onSelect:()=>void}){
 const [hover,setHover]=useState(false);useCursor(hover);const p=trophyPosition(index);
 return <group position={p} onClick={e=>{e.stopPropagation();onSelect()}} onPointerOver={e=>{e.stopPropagation();setHover(true)}} onPointerOut={()=>setHover(false)}>
 <Bevel position={[0,-.1,0]} size={[1.82,.2,.99]} color="#27292b" metal={.25} radius={.04}/>
 <Structure position={[0,.67,-.54]} size={[1.82,1.35,.07]} color="#292b2d" metal={.42} roughness={.32}/>
 <Structure position={[0,1.34,0]} size={[1.82,.08,1.05]} color="#29292b" metal={.35}/>
 {[-1,1].map(side=><group key={side}><Structure position={[side*.91,.64,.49]} size={[.055,1.35,.055]} color="#a68c58" metal={.77}/><Glass position={[side*.92,.64,0]} rotation={[0,Math.PI/2,0]} scale={[1.04,1.3,1]}/></group>)}
 <Glass position={[0,.66,.54]} scale={[1.78,1.3,1]}/>
 <Strip position={[0,1.28,.05]} size={[1.57,.025,.055]} color={active||hover?"#fff0b3":"#cbb78e"}/>
 <Sculpture index={index} active={active||hover}/>
 <Structure position={[0,-.04,.515]} size={[1.66,.19,.027]} color="#131c23" metal={.48}/>
 <Label position={[0,-.035,.543]} size={.075} width={1.57} color={discovered?"#e9d08b":"#e6e3db"}>{item.title}</Label>
 {active&&<pointLight position={[0,1.04,.3]} color="#ffe3aa" intensity={2.8} distance={3}/>}
 </group>;
}
export default function Museum({selected,discovered,onSelect}:{selected:string|null;discovered:string[];onSelect:(id:string)=>void}){
 return <group><Floor width={17} length={14} color="#4e4941"/>
 <Structure position={[0,2.25,7]} size={[17,4.5,.22]} color="#303236"/>
 {Array.from({length:15},(_,i)=><Structure key={i} surface="wood" position={[-7.7+i*1.1,2.22,6.86]} size={[.09,4.34,.10]} color="#64503d"/>)}
 <Bevel position={[0,.5,5.95]} size={[4.4,.30,.73]} color="#282722" radius={.06}/>
 <Strip position={[0,4.18,6.78]} size={[15.8,.05,.04]}/>
 <Structure position={[0,4.5,0]} size={[17,.2,14]} color="#282a2c"/>
 <Structure position={[0,2.25,-3.8]} size={[17,4.5,.18]} color="#242628" metal={.14}/>
 <Structure position={[0,.35,-3.1]} size={[15.5,.7,1.19]} color="#212325" metal={.25}/>
 {[-1,1].map(s=><group key={s}><Structure position={[s*8.45,2.25,0]} size={[.2,4.6,14]} color="#363533"/><Strip position={[s*8.3,4.31,0]} size={[.06,.045,13]}/></group>)}
 <Label position={[0,4.18,-3.68]} size={.25} color="#dabc82">THE FINAL XI · HONOURS</Label>
 <Strip position={[0,4.36,-3.18]} size={[15.1,.035,.08]}/>
 {trophies.map((t,i)=><Exhibit key={t.id} item={t} index={i} active={selected===t.id} discovered={discovered.includes(t.id)} onSelect={()=>onSelect(t.id)}/>)}
 {[-1,1].map(side=><group key={side}>{Array.from({length:6},(_,i)=><Structure key={i} position={[side*8.31,2.25,-5+i*2.12]} size={[.11,4.35,.10]} color="#78623e" metal={.62} roughness={.4}/>)}<Strip position={[side*8.27,.3,0]} size={[.045,.028,13]} color="#d2b27c"/></group>)}
 <pointLight position={[0,3.75,1.2]} color="#fff3d2" intensity={20} distance={13}/>
 <pointLight position={[-5,3.85,1]} color="#fff0ce" intensity={20} distance={14}/>
 <ClubCrest position={[0,3.02,6.72]} rotation={[0,Math.PI,0]} scale={1.45}/>{[-1,1].map(side=><group key={side}><FramedKit position={[side*8.25,2.25,2.2]} rotation={[0,-side*Math.PI/2,0]} scale={1.14}/><Pennant position={[side*8.25,2.3,-2.1]} rotation={[0,-side*Math.PI/2,0]} scale={1.1}/><Scarf position={[side*5,2.5,6.71]} rotation={[0,Math.PI,0]}/></group>)}
 <CeilingBaffles width={15.4} length={11.8} y={4.30} z={.3} rows={13}/><TrackLights width={13.8} length={9.4} y={4.17} z={.2} rows={5}/>
 <FloorRunner width={3.5} length={6.2} z={2.25} color="#24333a" trim="#a68b5a"/>
 {[-1,1].map(s=><group key={s}><PhotoFrame position={[s*8.23,2.47,4.6]} rotation={[0,-s*Math.PI/2,0]} width={2.35} height={1.27}/><BallStand position={[s*7.07,0,4.2]} scale={1.03}/></group>)}
 <pointLight position={[5,3.85,1]} color="#fff0ce" intensity={20} distance={14}/>
 </group>;
}
