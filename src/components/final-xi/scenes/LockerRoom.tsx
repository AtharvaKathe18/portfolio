"use client";
import {playStadiumCue} from "../stadium-audio";
import WalkDoor from "./WalkDoor";
import {TrackLights,CeilingBaffles,FloorRunner,EquipmentCase,GearBench,BallStand} from "./InteriorDetails";
import {Pennant,TacticsBoard,Scarf,FramedKit} from "./FootballDecor";
import {useFrame,useThree} from "@react-three/fiber";
import {useRef,useState,useMemo,useEffect} from "react";
import {Group,MathUtils,Mesh,Vector3,CatmullRomCurve3,TubeGeometry} from "three";
import {useCursor,useGLTF} from "@react-three/drei";
import {Floor,Structure,Bevel,Label,Strip,Signboard} from "./architecture";
import {lockers,lockerX,type ProjectEntry} from "../content";
export function lockerPosition(i:number):[number,number,number]{return [lockerX(i),1.48,-3.25];}
function Locker({project,index,active,onSelect}:{project:ProjectEntry;index:number;active:boolean;onSelect:()=>void}){
 const door=useRef<Group>(null),drawer=useRef<Group>(null),[drawerOpen,setDrawerOpen]=useState(false),[hover,setHover]=useState(false);useCursor(hover);
 const hanger=useMemo(()=>new TubeGeometry(new CatmullRomCurve3([new Vector3(-.34,0,0),new Vector3(0,.19,0),new Vector3(.34,0,0)]),24,.017,8,false),[]);useEffect(()=>()=>hanger.dispose(),[hanger]);
 const title=project.lockerLabel??project.title.toUpperCase();
 const {scene}=useGLTF("/matchday/athlete-opt-v1.glb",false,true);const jersey=scene.getObjectByName("Jersey");
 useEffect(()=>{if(active)playStadiumCue("locker",.55);},[active]);
 const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>{invalidate();},[active,drawerOpen,invalidate]);
 useFrame((_,dt)=>{const step=Math.min(dt,.1),angle=active?-1.45:0,z=drawerOpen?1.46:.87;if(door.current){door.current.rotation.y=MathUtils.damp(door.current.rotation.y,angle,5,step);if(Math.abs(door.current.rotation.y-angle)>.001)invalidate();}if(drawer.current){drawer.current.position.z=MathUtils.damp(drawer.current.position.z,z,7,step);if(Math.abs(drawer.current.position.z-z)>.001)invalidate();}});
 return <group position={lockerPosition(index)} scale={[.73,1,1]} onClick={e=>{e.stopPropagation();onSelect()}} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)}>
 <Structure position={[0,0,-.37]} size={[2.47,2.87,.13]} color="#252628"/>
 {[-1,1].map(s=><Structure key={s} position={[s*1.2,0,0]} size={[.14,2.88,.90]} color="#6e5237"/>)}
 <Structure position={[0,1.4,0]} size={[2.47,.12,.9]} color="#795c3e"/>
 <Structure position={[0,-1.39,0]} size={[2.47,.16,.9]} color="#795c3e"/>
 <Strip position={[0,1.31,.03]} size={[2.14,.025,.08]} color={active||hover?"#ffe1a6":"#b49f78"}/>
 <Bevel position={[0,0,-.285]} size={[2.19,1.86,.07]} color="#22313b" surface="leather" radius={.025}/>
 <Structure position={[0,.95,0]} size={[2.26,.06,.72]} color="#41392e"/>
 <mesh position={[0,.90,-.14]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.018,.018,1.9,16]}/><meshStandardMaterial color="#bda77a" metalness={.8} roughness={.25}/></mesh>
 <mesh geometry={hanger} position={[0,.68,-.12]} castShadow><meshStandardMaterial color="#b7bbb8" metalness={.8} roughness={.28}/></mesh>
 {jersey instanceof Mesh&&<mesh geometry={jersey.geometry} position={[0,-.75,-.13]} scale={[1.12,1.12,1.12]} castShadow receiveShadow><meshStandardMaterial color={index%2?"#bfc5c2":"#eee7d9"} roughness={.8}/></mesh>}
 <group position={[-.68,1.05,-.13]}>
 {Array.from({length:3},(_,i)=><Bevel key={i} position={[0,i*.07,0]} size={[.49,.075,.38]} color={i===1?"#a7977b":"#d8d4cb"} surface="leather" radius={.022}/>)}
 </group>
 <Bevel position={[.63,1.09,-.13]} size={[.55,.23,.36]} color="#132733" surface="leather" radius={.042}/>
 <mesh position={[.96,.68,-.08]} castShadow><cylinderGeometry args={[.055,.068,.36,16]}/><meshStandardMaterial color="#526b75" metalness={.45} roughness={.31}/></mesh>
 <mesh position={[.96,.88,-.08]}><cylinderGeometry args={[.055,.055,.035,16]}/><meshStandardMaterial color="#c6c7b9" metalness={.8} roughness={.25}/></mesh>
 <Structure position={[0,-1.06,-.04]} size={[2.25,.055,.73]} color="#594535" surface="wood"/>
 {[-.82,.82].map((x,i)=><group key={x} position={[x,-1.24,.08]} rotation={[0,i?-.25:.25,0]}><Bevel position={[0,.035,0]} size={[.31,.10,.52]} color="#1c2127" radius={.045} surface="leather"/><Bevel position={[0,.13,-.07]} size={[.25,.16,.34]} color={index%2?"#a7a9a4":"#ece2d1"} radius={.065} surface="leather"/>{Array.from({length:4},(_,j)=><Structure key={j} position={[0,.215,-.17+j*.053]} size={[.15,.009,.014]} color="#77716a"/>)}</group>)}
 <Bevel position={[0,-1.06,.36]} size={[1.63,.19,.09]} color="#14262e" metal={.38} radius={.025}/>
 <Label position={[0,-1.06,.414]} size={.12} width={1.5} maxHeight={.15} maxLines={1}>{title}</Label>
 <Bevel position={[0,-1.07,-.16]} size={[.44,.13,.29]} color="#d8d4c7" surface="leather" radius={.035}/>
 <group ref={door} position={[-1.18,0,.49]}>
 <Bevel position={[1.16,0,0]} size={[2.30,2.77,.115]} color="#b29472" surface="wood" rough={.49} radius={.035}/>
 <Bevel position={[1.16,0,.065]} size={[2.08,2.42,.045]} color="#bda080" surface="wood" rough={.48} radius={.018}/>
 {[-1,1].map(side=><Structure key={side} position={[1.16+side*.98,0,.098]} size={[.025,2.35,.025]} color="#929799" metal={.72}/>)}
 {[-.92,.92].map(y=><Bevel key={y} position={[.1,y,.10]} size={[.13,.23,.05]} color="#aaa69a" metal={.78} radius={.018}/>)}
 {Array.from({length:8},(_,i)=><Structure key={i} position={[1.16,1.08-i*.09,.102]} size={[1.45,.025,.017]} color="#241f1c" />)}
 <group position={[2.08,-.05,.16]}><mesh rotation={[0,0,0]} castShadow><cylinderGeometry args={[.034,.034,.35,20]}/><meshStandardMaterial color="#b6b9b5" metalness={.84} roughness={.29}/></mesh>{[-.155,.155].map(y=><mesh key={y} position={[0,y,-.028]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.023,.023,.085,16]}/><meshStandardMaterial color="#9da19d" metalness={.8} roughness={.31}/></mesh>)}</group>
 <Bevel position={[1.16,.12,.11]} size={[1.72,.73,.08]} color="#343836" metal={.15} radius={.03}/>
 <Label position={[1.16,.28,.174]} width={1.2} maxHeight={.23} maxLines={1} size={.22} color="#d8bb80">{String(index+1).padStart(2,"0")}</Label>
 <Label position={[1.16,-.07,.174]} size={.135} width={1.60} maxHeight={.24} maxLines={2}>{title}</Label>
 </group>
 <Bevel position={[0,-1.25,1.03]} size={[2.38,.18,1.13]} color="#6f5239" radius={.04}/>
 <Structure position={[0,-1.38,.64]} size={[2.25,.28,.14]} color="#39302a"/>
 <group ref={drawer} position={[0,-1.40,.87]} onClick={e=>{e.stopPropagation();if(!drawerOpen)playStadiumCue("locker",.38,1.15);setDrawerOpen(v=>!v);}} onPointerOver={e=>{e.stopPropagation();setHover(true);}} onPointerOut={()=>setHover(false)}>
 <Structure position={[0,.07,.11]} size={[2.11,.065,.70]} color="#2d302f" surface="wood"/>
 {[-1,1].map(side=><Structure key={side} position={[side*1.03,.18,.11]} size={[.065,.18,.70]} color="#665342" surface="wood"/>)}
 <Bevel position={[0,.17,.48]} size={[2.20,.22,.10]} color="#ad906e" surface="wood" radius={.023}/>
 <Bevel position={[0,.19,.55]} size={[.42,.06,.075]} color={drawerOpen?"#d9dcd5":"#b8bab4"} metal={.8} radius={.02}/>
 <Bevel position={[-.57,.17,.12]} size={[.55,.13,.4]} color="#c9c3b6" surface="leather" radius={.04}/>
 <Bevel position={[.03,.17,.12]} size={[.45,.10,.35]} color="#152b3d" surface="leather" radius={.025}/>
 <Structure position={[-.23,.18,.10]} size={[.045,.18,.64]} color="#6b5743" surface="wood"/>
 <Structure position={[.39,.18,.10]} size={[.045,.18,.64]} color="#6b5743" surface="wood"/>
 <Structure position={[-.57,.237,.12]} size={[.44,.014,.018]} color="#ad9b7f" metal={.3}/>
 <Structure position={[.03,.225,.12]} size={[.32,.015,.02]} color="#b9c6c3" metal={.3}/>
 <mesh position={[.64,.22,.12]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.09,.09,.40,24]}/><meshStandardMaterial color="#9faeac" metalness={.5} roughness={.4}/></mesh>
 </group>
 
 </group>;
}
export default function LockerRoom({selected,onSelect,walking=false,arriving=false,connected=false,entryConnected=false}:{selected:string|null;onSelect:(id:string)=>void;walking?:boolean;arriving?:boolean;connected?:boolean;entryConnected?:boolean}){
 return <group><Floor width={14} length={14} color="#91938b" tileSize={.65} roughness={.63}/>
 {[-1,1].map(side=><Structure key={side} position={[side*4.08,1.9,7]} size={[5.84,3.8,.22]} color="#35393c"/>)}
 <Structure position={[0,3.38,7]} size={[2.32,.84,.22]} color="#35393c"/>
 <WalkDoor position={[0,0,6.85]} rotation={Math.PI} open={walking||arriving} through={connected||entryConnected} label="PLAYER TUNNEL" arrivalLabel="LOCKER ROOM"/>
 {Array.from({length:14},(_,i)=>Math.abs(-6.5+i)<1.4?null:<Structure key={i} surface="wood" position={[-6.5+i,1.9,6.86]} size={[.10,3.65,.11]} color="#796246"/>)}
 <Strip position={[0,3.58,6.75]} size={[13,.04,.05]}/>
 <Bevel position={[-3.7,.49,6.2]} size={[2.5,.19,.65]} color="#6e5039" radius={.06}/>
 <Bevel position={[3.7,.49,6.2]} size={[2.5,.19,.65]} color="#6e5039" radius={.06}/>
 <Structure position={[0,3.8,0]} size={[14,.19,14]} color="#25292c"/><Structure position={[0,1.9,-4.05]} size={[14,3.8,.18]} color="#393c3c"/>
 {[-1,1].map(side=><group key={side}><Structure position={[side*6.95,1.9,0]} size={[.2,3.8,14]} color="#363839"/><Strip position={[side*6.83,3.57,0]} size={[.045,.055,13]}/></group>)}
 {[-1,1].map(side=><group key={side}>{Array.from({length:11},(_,i)=><Structure key={i} position={[side*6.82,1.9,-5.7+i*1.12]} size={[.06,3.55,.06]} color="#65615a" metal={.36}/>)}<Structure position={[side*6.80,.17,0]} size={[.12,.34,13.7]} color="#262a2c" metal={.4}/></group>)}
 <Signboard position={[0,3.30,-3.60]} width={6.0} height={.36} size={.24}>FIRST TEAM · PROJECT LOCKERS</Signboard>
 {lockers.map((p,i)=><Locker key={p.id} project={p} index={i} active={selected===p.id} onSelect={()=>onSelect(p.id)}/>)}
 <Bevel position={[0,.47,2.9]} size={[7.8,.18,1.05]} color="#756045" radius={.065}/>
 {[-3,0,3].map(x=><Structure key={x} position={[x,.20,2.9]} size={[.15,.4,.78]} color="#22272a" metal={.5}/>)}
 {[-1,1].map(side=><group key={side} position={[side*5.55,0,1.3]}><Bevel position={[0,.48,0]} size={[.88,.16,3.0]} color="#634b37" surface="wood" radius={.04}/>{[-1,1].map(z=><Structure key={z} position={[0,.22,z*1.15]} size={[.62,.44,.16]} color="#293239" metal={.5}/>)}
 <Bevel position={[0,.65,-.9]} size={[.62,.22,.79]} color="#1d2931" surface="leather" radius={.07}/>
 <Bevel position={[0,.66,.6]} size={[.62,.22,.74]} color="#514a43" surface="leather" radius={.07}/>
 </group>)}
 <Strip position={[0,3.65,1.8]} size={[10,.045,.09]}/><Strip position={[0,3.65,-2.3]} size={[10,.045,.09]}/>
 <pointLight position={[0,3.4,3]} color="#f1eee5" intensity={26} distance={14}/>
 {[-1,1].map(side=><group key={side}><TacticsBoard position={[side*6.72,2.35,1.4]} rotation={[0,-side*Math.PI/2,0]} scale={1.05}/><Pennant position={[side*6.72,2.15,-2.1]} rotation={[0,-side*Math.PI/2,0]}/><FramedKit position={[side*4.6,2.0,6.72]} rotation={[0,Math.PI,0]}/></group>)}<Scarf position={[2.3,2.9,6.72]} rotation={[0,Math.PI,0]}/>
 <CeilingBaffles width={12.5} length={11.6} y={3.58} z={1.1} rows={12}/><TrackLights width={11.7} length={10.1} y={3.45} z={1} rows={6}/>
 <FloorRunner width={7.6} length={4.1} z={.35} color="#25383c" trim="#9e845a"/>
 <GearBench position={[-4.8,0,5.1]} rotation={[0,Math.PI,0]}/><EquipmentCase position={[4.85,0,4.8]} rotation={[0,.3,0]}/><BallStand position={[5.8,0,-2.3]} scale={.8}/>
 <pointLight position={[0,3.35,-2.7]} color="#eae7dd" intensity={18} distance={12}/>
 </group>
}
