"use client";
import {TrackLights,CeilingBaffles,FloorRunner,PhotoFrame,BallStand} from "./InteriorDetails";
import {ClubCrest,Pennant,Scarf,FramedKit} from "./FootballDecor";
import {useState} from "react";
import TrophyModel from "./TrophyModel";
import {useCursor} from "@react-three/drei";
import {Structure,Strip,Label,Floor,Glass,Bevel} from "./architecture";
import WalkDoor from "./WalkDoor";
import {trophies,type TrophyEntry} from "../content";
export function trophyPosition(i:number):[number,number,number]{const cols=Math.ceil(trophies.length/2);return [(i%cols-(cols-1)/2)*2.03,i<cols?.8:2.59,-3.1];}
function Exhibit({item,index,active,discovered,onSelect}:{item:TrophyEntry;index:number;active:boolean;discovered:boolean;onSelect:()=>void}){
 const [hover,setHover]=useState(false);useCursor(hover);const p=trophyPosition(index);
 return <group position={p} onClick={e=>{e.stopPropagation();onSelect()}} onPointerOver={e=>{e.stopPropagation();setHover(true)}} onPointerOut={()=>setHover(false)}>
 <Bevel position={[0,-.1,0]} size={[1.82,.2,.99]} color="#514b43" metal={.10} radius={.04}/>
 <Bevel position={[0,.67,-.54]} size={[1.82,1.35,.075]} color="#48423c" metal={.05} rough={.57} radius={.025}/>
 <Bevel position={[0,.04,0]} size={[1.62,.08,.86]} color="#777167" metal={.04} rough={.35} radius={.025} surface="stone"/>
 <Structure position={[0,1.27,.48]} size={[1.78,.05,.07]} color="#a7a8a3" metal={.86} roughness={.25}/>
 <Structure position={[0,.03,.49]} size={[1.78,.045,.06]} color="#777d81" metal={.8}/>
 {[-1,1].map(side=><Strip key={side} position={[side*.76,.65,-.48]} size={[.014,1.08,.024]} color="#e6e2d8"/>)}
 <Structure position={[0,1.34,0]} size={[1.82,.08,1.05]} color="#29292b" metal={.35}/>
 {[-1,1].map(side=><group key={side}><Structure position={[side*.91,.64,.49]} size={[.055,1.35,.055]} color="#858c8e" metal={.77}/><Glass position={[side*.92,.64,0]} rotation={[0,Math.PI/2,0]} scale={[1.04,1.3,1]}/></group>)}
 <Glass position={[0,.66,.54]} scale={[1.78,1.3,1]}/>
 <Strip position={[0,1.28,.05]} size={[1.57,.025,.055]} color={active||hover?"#fff9dc":"#e6e3dc"}/>
 <group position={[0,.09,0]}><TrophyModel index={index} active={active||hover}/></group>
 <Bevel position={[0,-.067,.575]} size={[1.76,.205,.06]} color="#131c23" metal={.36} radius={.015}/>
 <Label position={[0,-.067,.614]} size={.095} width={1.64} maxHeight={.16} maxLines={2} color={discovered?"#e9d08b":"#e6e3db"}>{item.title}</Label>
 {active&&<pointLight position={[0,1.18,.1]} color="#fff2dd" intensity={3.8} distance={2.0} decay={2}/>}
 </group>;
}
export default function Museum({selected,discovered,onSelect,walking=false,arriving=false,connected=false,entryConnected=false}:{selected:string|null;discovered:string[];onSelect:(id:string)=>void;walking?:boolean;arriving?:boolean;connected?:boolean;entryConnected?:boolean}){
 return <group><Floor width={17} length={14} color="#97948a" tileSize={.9} roughness={.43}/>
 {[-1,1].map(side=><Structure key={side} position={[side*4.83,2.25,7]} size={[7.34,4.5,.22]} color="#303236"/>)}
 <Structure position={[0,3.72,7]} size={[2.32,1.56,.22]} color="#303236"/>
 <WalkDoor position={[0,0,6.85]} rotation={Math.PI} open={walking||arriving} through={connected||entryConnected} label="LOCKER ROOM" arrivalLabel="TROPHY MUSEUM"/>
 {Array.from({length:15},(_,i)=>Math.abs(-7.7+i*1.1)<1.4?null:<Structure key={i} surface="wood" position={[-7.7+i*1.1,2.22,6.86]} size={[.09,4.34,.10]} color="#64503d"/>)}
 {[-1,1].map(side=><Bevel key={side} position={[side*3.1,.5,5.95]} size={[2.4,.30,.73]} color="#282722" radius={.06}/>)}
 <Strip position={[0,4.18,6.78]} size={[15.8,.05,.04]}/>
 <Structure position={[0,4.5,0]} size={[17,.2,14]} color="#282a2c"/>
 <Structure position={[0,2.25,-3.8]} size={[17,4.5,.18]} color="#625d56" metal={.05}/>
 <Structure position={[0,.35,-3.1]} size={[15.5,.7,1.19]} color="#212325" metal={.25}/>
 {[-1,1].map(s=><group key={s}><Structure position={[s*8.45,2.25,0]} size={[.2,4.6,14]} color="#363533"/><Strip position={[s*8.3,4.31,0]} size={[.06,.045,13]}/></group>)}
 <Strip position={[0,4.36,-3.18]} size={[15.1,.035,.08]}/>
 {trophies.map((t,i)=><Exhibit key={t.id} item={t} index={i} active={selected===t.id} discovered={discovered.includes(t.id)} onSelect={()=>onSelect(t.id)}/>)}
 {[-1,1].map(side=><group key={side}>{Array.from({length:6},(_,i)=><Structure key={i} position={[side*8.31,2.25,-5+i*2.12]} size={[.11,4.35,.10]} color="#888882" metal={.62} roughness={.4}/>)}<Strip position={[side*8.27,.3,0]} size={[.045,.028,13]} color="#d2b27c"/></group>)}
 <pointLight position={[0,3.75,1.2]} color="#f3efe5" intensity={20} distance={13}/>
 <pointLight position={[-5,3.85,1]} color="#f3efe5" intensity={20} distance={14}/>
 <ClubCrest position={[0,3.9,6.72]} rotation={[0,Math.PI,0]} scale={1.45}/>{[-1,1].map(side=><group key={side}><FramedKit position={[side*8.25,2.25,2.2]} rotation={[0,-side*Math.PI/2,0]} scale={1.14}/><Pennant position={[side*8.25,2.3,-2.1]} rotation={[0,-side*Math.PI/2,0]} scale={1.1}/><Scarf position={[side*5,2.5,6.71]} rotation={[0,Math.PI,0]}/></group>)}
 <CeilingBaffles width={15.4} length={11.8} y={4.30} z={.3} rows={13}/><TrackLights width={13.8} length={9.4} y={4.17} z={.2} rows={5}/>
 <FloorRunner width={3.5} length={6.2} z={2.25} color="#55534e" trim="#777268"/>
 {[-1,1].map(s=><group key={s}><PhotoFrame position={[s*8.23,2.47,4.6]} rotation={[0,-s*Math.PI/2,0]} width={2.35} height={1.27}/><BallStand position={[s*7.07,0,4.2]} scale={1.03}/></group>)}
 <pointLight position={[0,3.75,-1.8]} color="#eeeae0" intensity={18} distance={10}/>
 <pointLight position={[5,3.85,1]} color="#f3efe5" intensity={20} distance={14}/>
 </group>;
}
