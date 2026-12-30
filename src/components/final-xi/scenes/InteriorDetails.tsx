"use client";
import {useMemo,useEffect,useRef} from "react";
import {useTexture} from "@react-three/drei";
import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from "three";
import {BatchPart,Bevel,Label,Structure,Strip,Glass} from "./architecture";
import {DetailedFootball,DetailedGoal} from "@/components/game/MatchEquipment";
type V=[number,number,number];
export function TrackLights({width,length,y,z=0,rows=6}:{width:number;length:number;y:number;z?:number;rows?:number}){
 const positions=useMemo<V[]>(()=>Array.from({length:rows},(_,i)=>[-width*.28,width*.28].map(x=>[x,y,z+length/2-(i+.5)*length/rows] as V)).flat(),[width,length,y,z,rows]);
 return <group><BatchPart positions={positions} size={[.82,.11,.25]} color="#20292d" metal={.5} radius={.03} shadow={false}/>{positions.map(([x,y,z],i)=><group key={i}><Strip position={[x,y-.061,z]} size={[.66,.018,.16]} color={i%4===0?"#d7e6f4":"#f2dfb9"}/><Structure position={[x,y-.04,z-.16]} size={[.85,.06,.023]} color="#6d7374" metal={.64}/></group>)}</group>;
}
export function CeilingBaffles({width,length,y,z=0,rows=12}:{width:number;length:number;y:number;z?:number;rows?:number}){
 const positions=useMemo<V[]>(()=>Array.from({length:rows},(_,i)=>[0,y,z+length/2-(i+.5)*length/rows]),[length,y,z,rows]);
 return <group><BatchPart positions={positions} size={[width,.09,.08]} color="#293135" metal={.22} shadow={false}/><BatchPart positions={positions.map(([x,y,z])=>[x,y-.052,z])} size={[width-.25,.019,.06]} color="#62635f" metal={.38} shadow={false}/><Structure position={[-width*.4,y+.02,z]} size={[.11,.16,length]} color="#262f35" metal={.5}/><Structure position={[width*.4,y+.02,z]} size={[.11,.16,length]} color="#262f35" metal={.5}/></group>;
}
export function WallBase({halfWidth,length,z=0,height=.77}:{halfWidth:number;length:number;z?:number;height?:number}){
 const bolts=useMemo<V[]>(()=>[-1,1].flatMap(s=>Array.from({length:Math.ceil(length/.72)},(_,i)=>[s*(halfWidth-.035),height-.08,z-length/2+.32+i*.72] as V)),[halfWidth,length,z,height]);
 return <group>{[-1,1].map(s=><group key={s}><Structure position={[s*halfWidth,height*.46,z]} size={[.065,height*.92,length]} color="#182a35" roughness={.55}/><Structure position={[s*(halfWidth-.055),height,z]} size={[.075,.045,length]} color="#b69a66" metal={.72} roughness={.34}/><Structure position={[s*(halfWidth-.055),.12,z]} size={[.10,.20,length]} color="#151b21" metal={.4}/></group>)}<BatchPart positions={bolts} size={[.04,.028,.035]} color="#a6a39b" metal={.8} radius={.006} shadow={false}/></group>;
}
export function FloorRunner({width,length,z=0,y=.025,color="#21343d",trim="#b19a72"}:{width:number;length:number;z?:number;y?:number;color?:string;trim?:string}){
 const tex=useMemo(()=>{const c=document.createElement("canvas");c.width=256;c.height=256;const x=c.getContext("2d")!;x.fillStyle="#929292";x.fillRect(0,0,256,256);for(let i=0;i<256;i+=4){x.fillStyle=i%8===0?"#666":"#aaa";x.fillRect(0,i,256,1);}for(let i=0;i<256;i+=5){x.fillStyle="#ffffff19";x.fillRect(i,0,1,256);}const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(width*2,length*2);t.anisotropy=8;return t;},[width,length]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <group><mesh position={[0,y,z]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[width,length]}/><meshStandardMaterial color={color} map={tex} bumpMap={tex} bumpScale={.018} roughness={.98}/></mesh>{[-1,1].map(s=><Structure key={s} position={[s*(width/2-.045),y+.002,z]} size={[.035,.009,length]} color={trim} metal={.1}/>)}</group>;
}
export function PhotoFrame({position,rotation=[0,0,0],width=2.5,height=1.35}:{position:V;rotation?:V;width?:number;height?:number}){
 const map=useTexture("/matchday/real-match-photograph.jpg");
 return <group position={position} rotation={rotation}><Bevel position={[0,0,0]} size={[width+.16,height+.16,.105]} color="#877656" metal={.6} rough={.27} radius={.04}/><mesh position={[0,0,.065]}><planeGeometry args={[width,height]}/><meshBasicMaterial map={map} color="#dce1e3"/></mesh><Glass position={[0,0,.08]} scale={[width,height,1]}/><Structure position={[0,height/2+.16,.095]} size={[width*.55,.07,.18]} color="#535a5c" metal={.65}/><Strip position={[0,height/2+.12,.13]} size={[width*.49,.022,.09]} color="#f3dfb8"/></group>;
}
export function EquipmentCase({position,rotation=[0,0,0],scale=1}:{position:V;rotation?:V;scale?:number}){
 const corners=useMemo<V[]>(()=>[-1,1].flatMap(x=>[-1,1].flatMap(z=>[-1,1].map(y=>[x*.57,.34+y*.27,z*.32] as V))),[]);
 return <group position={position} rotation={rotation} scale={scale}>
 <Bevel position={[0,.35,0]} size={[1.24,.65,.75]} color="#212b33" metal={.2} radius={.055}/><Bevel position={[0,.67,0]} size={[1.26,.14,.77]} color="#303a42" metal={.35} radius={.035}/>
 <BatchPart positions={corners} size={[.12,.12,.12]} color="#a3a9a6" metal={.8} rough={.3} radius={.02}/>
 {[-1,1].map(s=><group key={s}><Structure position={[s*.56,.36,.38]} size={[.06,.59,.055]} color="#889695" metal={.82}/><Bevel position={[s*.28,.55,.404]} size={[.12,.13,.035]} color="#a8b2ae" metal={.85} radius={.014}/></group>)}
 <Bevel position={[0,.4,.42]} size={[.29,.055,.085]} color="#9ba8a7" metal={.8} radius={.018}/>
 <Label position={[0,.23,.400]} width={.74} maxHeight={.12} maxLines={1} size={.087} color="#d1bf94">FINAL XI · KIT</Label>
 </group>;
}
export function BallStand({position,scale=1}:{position:V;scale?:number}){
 return <group position={position} scale={scale}><Bevel position={[0,.26,0]} size={[.63,.52,.63]} color="#27313a" metal={.4} radius={.045}/><mesh position={[0,.56,0]}><cylinderGeometry args={[.23,.28,.10,32]}/><meshStandardMaterial color="#bca168" metalness={.8} roughness={.28}/></mesh><group position={[0,.79,0]} scale={1.85}><DetailedFootball/></group><Label position={[0,.27,.338]} width={.55} maxHeight={.11} maxLines={1} size={.08}>MATCH BALL</Label></group>;
}
export function GearBench({position,rotation=[0,0,0]}:{position:V;rotation?:V}){
 return <group position={position} rotation={rotation}><Bevel position={[0,.47,0]} size={[1.9,.14,.64]} color="#735b41" surface="wood" radius={.035}/>{[-.72,.72].map(x=><Structure key={x} position={[x,.23,0]} size={[.14,.46,.55]} color="#26323a" metal={.65}/>)}<Bevel position={[-.44,.65,.02]} size={[.60,.23,.44]} color="#213444" surface="leather" radius={.08}/><mesh position={[-.44,.79,.02]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[.13,.022,8,24,Math.PI]}/><meshStandardMaterial color="#71818b" roughness={.7}/></mesh>{[0.25,.50].map((x,i)=><group key={x} position={[x,.55,.03]} rotation={[0,i*.2,0]}><Bevel position={[0,.035,0]} size={[.19,.07,.36]} color="#20272b" radius={.035}/><Bevel position={[0,.11,-.04]} size={[.16,.12,.27]} color="#e5dcce" radius={.055} surface="leather"/>{[0,1,2].map(j=><Structure key={j} position={[0,.164,-.09+j*.045]} size={[.10,.008,.01]} color="#7a756b"/>)}</group>)}</group>;
}
export function PortalPitch(){
 const [diffuse,normal,roughness]=useTexture(["/matchday/turf-color.webp","/matchday/turf-normal.webp","/matchday/turf-roughness.webp"]);
 const maps=useMemo(()=>[diffuse,normal,roughness].map((t,i)=>{const m=t.clone();m.wrapS=m.wrapT=RepeatWrapping;m.repeat.set(14,17);m.anisotropy=8;if(i===0)m.colorSpace=SRGBColorSpace;return m;}),[diffuse,normal,roughness]);useEffect(()=>()=>maps.forEach(m=>m.dispose()),[maps]);
 const impact=useRef<null>(null);
 const seats=useMemo<V[]>(()=>Array.from({length:8},(_,row)=>Array.from({length:36},(_,col)=>[-12.25+col*.7, .64+row*.62,-28.05-row*.9] as V)).flat(),[]);
 return <group>
 <mesh position={[0,-.035,-24]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[18,17]}/><meshStandardMaterial color="#91a489" map={maps[0]} normalMap={maps[1]} roughnessMap={maps[2]} roughness={.96}/></mesh>
 {[-1,1].map(s=><group key={s}><Structure position={[s*4.4,.02,-21.6]} size={[.055,.014,8]} color="#e4e5dc"/><Structure position={[s*5.9,.73,-23.2]} size={[.07,1.35,13.5]} color="#819296" metal={.63}/>{Array.from({length:6},(_,i)=><Structure key={i} position={[s*5.9,.7,-17.4-i*2.2]} size={[.075,1.4,.075]} color="#a0a9a8" metal={.75}/>)}</group>)}
 <Structure position={[0,.02,-19.1]} size={[9,.016,.065]} color="#e4e5dc"/>
 <group position={[0,0,-24.6]}><DetailedGoal impact={impact}/></group>
 {Array.from({length:8},(_,i)=><group key={i}><Structure position={[0,.22+i*.62,-28.1-i*.9]} size={[26,.44,.93]} color="#8a8d88" roughness={.79}/><Structure position={[0,.51+i*.62,-28.1-i*.9]} size={[26,.13,.88]} color="#a1a19a" roughness={.75}/></group>)}
 <BatchPart positions={seats} size={[.53,.39,.48]} color="#4a5653" rough={.68} radius={.06} shadow={false}/><BatchPart positions={seats.map(([x,y,z])=>[x,y+.28,z-.2])} size={[.52,.50,.15]} color="#40514a" radius={.035} shadow={false}/>
 {[-1,1].map(s=><group key={s}><Structure position={[s*7.4,3.3,-28.1]} size={[.22,6.6,.22]} color="#77858d" metal={.7}/><Structure position={[s*7.4,6.4,-28.1]} size={[1.75,.65,.24]} color="#384654" metal={.65}/>{Array.from({length:6},(_,i)=><Strip key={i} position={[s*7.4+(i%3-1)*.48,6.24+Math.floor(i/3)*.32,-27.95]} size={[.38,.22,.055]} color="#dfeeff"/>)}</group>)}
 <Structure position={[0,5.7,-35.3]} size={[27,3.2,.24]} color="#676d6b" metal={.13}/><Structure position={[0,7.25,-30.9]} size={[27,.22,9.4]} color="#616662" metal={.42}/>{Array.from({length:9},(_,i)=><group key={i}><Structure position={[-12+i*3,7.02,-31]} size={[.115,.28,8.8]} color="#9ea29b" metal={.65}/><Strip position={[-12+i*3,6.87,-27.4]} size={[.42,.12,.35]} color="#f0f1eb"/></group>)}<pointLight position={[0,5,-23]} color="#eef2f1" intensity={44} distance={22}/>
 </group>;
}
