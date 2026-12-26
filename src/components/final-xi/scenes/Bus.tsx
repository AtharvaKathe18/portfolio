"use client";
import {TrackLights,PhotoFrame,EquipmentCase} from "./InteriorDetails";
import {ClubCrest} from "./FootballDecor";
import {Structure,Bevel,Strip,Label,Floor,Glass,BatchPart,Signboard} from "./architecture";
import {profile} from "../content";
import {useCursor} from "@react-three/drei";
import {useFrame} from "@react-three/fiber";
import {useRef,useState,useMemo} from "react";
import {Group,MathUtils} from "three";

type V=[number,number,number];
function Seats(){
 // Coach seats share instanced geometry rather than duplicating each mesh.
 const rows=useMemo(()=>{const list:V[]=[];for(const side of [-1,1])for(let i=0;i<8;i++){if(side===1&&i===7)continue;list.push([side*1.62,0,5.9-i*1.83]);}return list;},[]);
 const seats=useMemo(()=>rows.flatMap(([x,y,z])=>[[x-.40,y,z],[x+.40,y,z]] as V[]),[rows]);
 const at=(x:number,y:number,z:number):V[]=>seats.map(p=>[p[0]+x,y,p[2]+z]);
 const arms=(y:number,z:number):V[]=>rows.flatMap(([x,,p])=>[-.80,0,.80].map(dx=>[x+dx,y,p+z] as V));
 const sides=(x:number,y:number,z:number):V[]=>[...at(-x,y,z),...at(x,y,z)];
 return <>
 {/* Floor-mounted pedestal, shaped seat base, raised thigh bolsters. */}
 <BatchPart positions={at(0,.08,.02)} size={[.57,.12,.64]} color="#40454a" metal={.60} radius={.025}/>
 <BatchPart positions={at(0,.26,.015)} size={[.46,.33,.54]} color="#222d34" metal={.55} radius={.065}/>
 <BatchPart positions={at(0,.43,-.035)} size={[.74,.15,.90]} color="#172127" metal={.3} radius={.05}/>
 <BatchPart positions={at(0,.54,-.075)} size={[.75,.23,.90]} color="#39434b" surface="leather" rough={.62} radius={.11}/>
 <BatchPart positions={sides(.29,.59,-.08)} size={[.17,.19,.78]} color="#242e37" surface="leather" rough={.45} radius={.08}/>
 <BatchPart positions={at(0,.61,-.10)} size={[.43,.07,.64]} color="#465059" surface="leather" rough={.70} radius={.035}/>
 {/* Separate sculpted back shell, lumbar support and shoulder/neck cushions. */}
 <BatchPart positions={at(0,.94,.30)} size={[.76,.89,.24]} color="#222b33" surface="leather" rough={.48} radius={.115}/>
 <BatchPart positions={at(0,1.29,.32)} size={[.69,.37,.26]} color="#26323a" surface="leather" rough={.48} radius={.12}/>
 <BatchPart positions={at(0,.94,.175)} size={[.48,.60,.17]} color="#465059" surface="leather" rough={.68} radius={.085}/>
 <BatchPart positions={sides(.26,1.04,.17)} size={[.16,.74,.18]} color="#323d45" surface="leather" rough={.50} radius={.075}/>
 <BatchPart positions={at(0,.77,.13)} size={[.42,.21,.13]} color="#3d4951" surface="leather" rough={.64} radius={.06}/>
 <BatchPart positions={sides(.13,1.43,.31)} size={[.045,.16,.045]} color="#8b908e" metal={.82} radius={.01}/>
 <BatchPart positions={at(0,1.56,.31)} size={[.60,.29,.28]} color="#2b3741" surface="leather" rough={.47} radius={.105}/>
 <BatchPart positions={at(0,1.56,.158)} size={[.44,.20,.045]} color="#46535c" surface="leather" rough={.64} radius={.022}/>
 <BatchPart positions={at(0,1.56,.458)} size={[.45,.19,.025]} color="#3c4850" surface="leather" rough={.60} radius={.022}/>
 <BatchPart positions={at(0,1.56,.477)} size={[.14,.045,.015]} color="#b6a077" metal={.45} radius={.007} shadow={false}/>
 {/* Rear-facing premium shell, fold-down tray table, latch and magazine pocket. */}
 <BatchPart positions={at(0,1.05,.429)} size={[.63,.56,.055]} color="#303b44" surface="leather" rough={.50} radius={.027}/>
 <BatchPart positions={at(0,.99,.469)} size={[.53,.33,.042]} color="#18252d" metal={.20} rough={.38} radius={.025}/>
 <BatchPart positions={at(0,1.146,.498)} size={[.20,.033,.033]} color="#929d9e" metal={.63} radius={.012}/>
 <BatchPart positions={sides(.22,.835,.496)} size={[.055,.04,.045]} color="#858b88" metal={.66} radius={.008}/>
 <BatchPart positions={at(0,.70,.435)} size={[.58,.20,.08]} color="#202a31" surface="leather" rough={.83} radius={.025}/>
 <BatchPart positions={at(0,.79,.482)} size={[.56,.030,.03]} color="#61717a" surface="leather" rough={.85} radius={.006}/>
 <BatchPart positions={Array.from({length:8},(_,i)=>at(-.245+i*.070,.69,.48)).flat()} size={[.013,.15,.012]} color="#4f6069" surface="leather" rough={.87} radius={.005} shadow={false}/>
 <BatchPart positions={Array.from({length:3},(_,i)=>at(0,.645+i*.052,.489)).flat()} size={[.53,.012,.012]} color="#4f6069" surface="leather" rough={.87} radius={.004} shadow={false}/>
 <BatchPart positions={at(0,.45,.42)} size={[.38,.055,.11]} color="#29383f" metal={.55} radius={.015}/>
 {/* Piping sits on the shell surface, away from the readable bus signs. */}
 <BatchPart positions={sides(.30,1.07,.442)} size={[.018,.44,.018]} color="#777c7d" surface="leather" rough={.75} radius={.006} shadow={false}/>
 <BatchPart positions={Array.from({length:7},(_,i)=>sides(.30,.88+i*.056,.453)).flat()} size={[.028,.009,.010]} color="#a0a7a7" rough={.79} radius={.003} shadow={false}/>
 {/* Three supports/armrests per pair, rather than intersecting duplicate arms. */}
 <BatchPart positions={arms(.56,.05)} size={[.09,.35,.10]} color="#202c33" metal={.45} radius={.024}/>
 <BatchPart positions={arms(.77,-.04)} size={[.115,.115,.68]} color="#36434b" surface="leather" rough={.54} radius={.045}/>
 <BatchPart positions={arms(.78,-.36)} size={[.085,.055,.075]} color="#8c9594" metal={.58} radius={.018}/>
 <BatchPart positions={at(.19,.68,-.30)} size={[.09,.035,.12]} color="#8e4b45" radius={.012}/>
 <BatchPart positions={at(-.18,.66,-.22)} size={[.06,.025,.24]} color="#1c2328" surface="leather" radius={.008}/>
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
 return <group scale={[.66,1,.85]}>
 <Floor width={5} length={17} color="#465054" position={[0,-.02,-1]}/>
 <Structure position={[0,2.65,-1]} size={[5.15,.18,17]} color="#b8b9b2" />
 <Bevel position={[0,2.545,-1]} size={[1.55,.10,16.5]} color="#a5a8a5" radius={.035}/>
 <Structure position={[0,1.35,-9.5]} size={[5.1,2.8,.16]} color="#20262b"/>
 <Structure position={[0,1.35,7.52]} size={[5.1,2.8,.18]} color="#292e32"/>
 <Bevel surface="leather" position={[0,1.27,7.38]} size={[4.4,1.62,.18]} color="#24272c" radius={.09}/>
 <Signboard position={[0,2.36,7.21]} rotation={[0,Math.PI,0]} width={2.45} height={.25} size={.145}>FINAL XI · TEAM TRANSPORT</Signboard>
 {Array.from({length:9},(_,i)=><group key={i}><Structure position={[0,2.51,6-i*1.78]} size={[.73,.07,.26]} color="#444850" metal={.3}/>{Array.from({length:6},(_,j)=><Structure key={j} position={[0,2.461,6-i*1.78-.1+j*.04]} size={[.59,.012,.012]} color="#121619"/>)}</group>)}
 {[ -1,1].map(side=><group key={side}>
 <Structure position={[side*2.48,.38,side===1?.19:-1]} size={[.16,.76,side===1?14.62:17]} color="#333d43"/>{side===1&&<Structure position={[2.48,.38,-9.25]} size={[.16,.76,.5]} color="#363533"/>}
 <Structure position={[side*2.48,2.36,-1]} size={[.22,.47,17]} color="#9c9f9d"/>
 <Structure position={[side*2.02,2.13,side===1?.19:-1]} size={[.8,.1,side===1?14.62:16]} color="#737d80" metal={.15}/>
 {Array.from({length:8},(_,i)=>{if(side===1&&i===7)return null;const z=5.85-i*1.83;return <group key={i}><Bevel position={[side*2.08,2.29,z]} size={[.71,.24,1.67]} color="#b2b2ab" metal={.24} rough={.52} radius={.045}/><Structure position={[side*1.704,2.25,z]} size={[.035,.07,.29]} color="#aab0ad" metal={.75}/>
 <Bevel position={[side*1.95,2.055,z]} size={[.42,.055,1.15]} color="#303c43" metal={.24} radius={.02}/>
 <Strip position={[side*1.83,2.021,z-.32]} size={[.13,.016,.19]} color="#f2eee2"/>
 <Strip position={[side*1.83,2.021,z+.32]} size={[.13,.016,.19]} color="#f0eee4"/>
 <Structure position={[side*2.07,2.016,z]} size={[.09,.021,.20]} color="#838a88" metal={.4}/>
 </group>})}
 <Strip position={[side*1.63,2.5,-1]} size={[.055,.035,16.4]} color="#e9e3d8"/>
 <Structure position={[side*2.40,.79,side===1?.19:-1]} size={[.13,.16,side===1?14.62:16.7]} color="#788078" metal={.35}/>
 <Strip position={[side*2.345,.72,side===1?.19:-1]} size={[.018,.024,side===1?14.62:16.5]} color="#797c77"/>
 {Array.from({length:8},(_,i)=>{const z=5.9-i*1.83;if(side===1&&i===7)return null;return <group key={i}>
 <Structure position={[side*2.48,1.47,z-.92]} size={[.18,1.55,.15]} color="#292f34" metal={.3}/>
 <Structure position={[side*2.47,1.49,z-.82]} size={[.11,1.5,.10]} color="#252b30" metal={.1}/><Structure position={[side*2.47,1.49,z+.82]} size={[.11,1.5,.10]} color="#252b30" metal={.1}/>
 <Bevel position={[side*2.42,.76,z]} size={[.18,.115,1.69]} color="#53616a" radius={.035}/>
 <Structure position={[side*2.405,2.18,z]} size={[.08,.06,1.67]} color="#6c7577" metal={.2}/>
 <mesh position={[side*2.42,1.48,z]} rotation={[0,-side*Math.PI/2,0]}><planeGeometry args={[1.68,1.42]}/><meshPhysicalMaterial color="#8d9da4" transparent opacity={.12} roughness={.17} depthWrite={false}/></mesh>
 <Glass position={[side*2.408,1.48,z]} rotation={[0,-side*Math.PI/2,0]} scale={[1.68,1.42,1]}/>

 </group>})}
 </group>)}
 {/* Actual stadium service concourse outside the coach, visible with parallax
 through the windows rather than a repeating picture of the inside of a stadium. */}
 <Floor width={34} length={28} color="#555851" position={[0,-.62,-1]}/>
 {[-1,1].map(side=><group key={side} position={[side*12,0,-1]}>
 <Structure position={[0,3.2,0]} size={[.55,8,25]} color="#777b7d"/>
 <Structure position={[-side*.42,2.1,0]} size={[.20,3.6,25]} color="#404b52" metal={.18}/>
 {Array.from({length:10},(_,i)=><group key={i} position={[0,0,-10.8+i*2.4]}>
 <Structure position={[-side*.68,3.2,0]} size={[.7,8,.30]} color="#a9aba4"/>
 <Structure position={[-side*.59,4.8,1.12]} size={[.14,2.4,2.04]} color="#263239" metal={.16}/>
 <Strip position={[-side*.76,3.35,1.1]} size={[.13,.07,1.8]} color="#edf1ea"/>
 </group>)}
 <Structure position={[-side*1.5,4.1,0]} size={[3.5,.20,25]} color="#6c7377" metal={.30}/>
 <pointLight position={[-side*2.4,3.8,2]} color="#e6edf4" intensity={38} distance={17}/>
 <pointLight position={[-side*2.4,3.8,-7]} color="#e9eff3" intensity={32} distance={14}/>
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
 <Bevel position={[0,.01,-1]} size={[1.05,.035,17]} color="#233038" radius={.015} surface="leather"/>
 <Strip position={[-.58,.021,-1]} size={[.024,.012,16.6]} color="#ad9b73"/>
 <Strip position={[.58,.021,-1]} size={[.024,.012,16.6]} color="#ad9b73"/>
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
 <pointLight position={[0,2.2,-7]} color="#efebe2" intensity={9} distance={8}/>
 <ClubCrest position={[0,1.68,7.20]} rotation={[0,Math.PI,0]} scale={.74}/>
 <TrackLights width={3.8} length={14.5} y={2.43} z={-.9} rows={8}/>
 <PhotoFrame position={[-1.65,1.40,-9.24]} width={.92} height={.55}/><EquipmentCase position={[-1.45,0,-8.1]} scale={.65}/>
 <pointLight position={[0,2.2,2]} color="#efede5" intensity={10} distance={9}/>
 <pointLight position={[0,2.19,-3.35]} color="#e8edf0" intensity={8} distance={6}/>
 <pointLight position={[0,2.19,5.8]} color="#d9e0db" intensity={7} distance={6}/>
 </group>;
}
