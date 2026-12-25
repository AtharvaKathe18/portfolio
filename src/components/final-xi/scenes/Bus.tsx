"use client";
import {Structure,Bevel,Strip,Label,Floor,Glass} from "./architecture";
import {profile} from "../content";
import {useTexture} from "@react-three/drei";

function Seat({x,z}:{x:number;z:number}){
 return <group position={[x,0,z]}>
 <Structure position={[0,.22,0]} size={[.55,.44,.65]} color="#292d31" metal={.65}/>
 <Bevel surface="leather" position={[0,.51,0]} size={[.81,.24,.84]} color="#24282b" rough={.42} radius={.11}/>
 <Bevel surface="leather" position={[0,.96,.32]} size={[.83,.98,.21]} color="#282c30" rough={.4} radius={.11}/>
 <Bevel surface="leather" position={[0,1.45,.33]} size={[.62,.31,.21]} color="#303337" rough={.38} radius={.09}/>
 <Bevel surface="leather" position={[-.43,.75,.04]} size={[.12,.13,.64]} color="#191d21" radius={.045}/>
 <Bevel surface="leather" position={[.43,.75,.04]} size={[.12,.13,.64]} color="#191d21" radius={.045}/>
 <Structure position={[0,.97,.438]} size={[.52,.28,.012]} color="#1d2428" metal={.3}/>
 {[-1,1].map(side=><group key={side}><Bevel surface="leather" position={[side*.30,1.0,.20]} size={[.13,.76,.13]} color="#353c42" radius={.035}/><Structure position={[side*.31,.98,.274]} size={[.009,.64,.009]} color="#97846b"/><Structure position={[side*.36,.53,-.24]} size={[.055,.07,.33]} color="#24262a" metal={.5}/></group>)}
 <Label position={[0,1.4,.446]} size={.065}>XI</Label>
 </group>;
}
export default function Bus({onOpen}:{onOpen:()=>void}){
 const photo=useTexture("/matchday/night-arena.webp");
 return <group>
 <Floor width={5} length={17} color="#303030" position={[0,-.02,-1]}/>
 <Structure position={[0,2.65,-1]} size={[5.15,.18,17]} color="#282a2c" />
 <Structure position={[0,1.35,-9.5]} size={[5.1,2.8,.16]} color="#20262b"/>
 <Structure position={[0,1.35,7.52]} size={[5.1,2.8,.18]} color="#292e32"/>
 <Bevel surface="leather" position={[0,1.27,7.38]} size={[4.4,1.62,.18]} color="#24272c" radius={.09}/>
 <Label position={[0,2.24,7.23]} rotation={[0,Math.PI,0]} size={.13}>FINAL XI · TEAM TRANSPORT</Label>
 {Array.from({length:9},(_,i)=><group key={i}><Structure position={[0,2.51,6-i*1.78]} size={[.73,.07,.26]} color="#444850" metal={.3}/>{Array.from({length:6},(_,j)=><Structure key={j} position={[0,2.461,6-i*1.78-.1+j*.04]} size={[.59,.012,.012]} color="#121619"/>)}</group>)}
 {[ -1,1].map(side=><group key={side}>
 <Structure position={[side*2.48,.38,-1]} size={[.16,.76,17]} color="#363533"/>
 <Structure position={[side*2.48,2.36,-1]} size={[.22,.47,17]} color="#353432"/>
 <Structure position={[side*2.02,2.13,-1]} size={[.8,.1,16]} color="#303135" metal={.4}/>
 <Strip position={[side*1.63,2.5,-1]} size={[.055,.035,16.4]}/>
 {Array.from({length:8},(_,i)=>{const z=5.9-i*1.83;return <group key={i}>
 <Structure position={[side*2.48,1.47,z-.92]} size={[.18,1.55,.15]} color="#292b2f" metal={.3}/>
 <mesh position={[side*2.59,1.48,z]} rotation={[0,-side*Math.PI/2,0]}><planeGeometry args={[1.68,1.42]}/><meshBasicMaterial map={photo} color="#8f9eb3"/></mesh>
 <Glass position={[side*2.45,1.48,z]} rotation={[0,-side*Math.PI/2,0]} scale={[1.68,1.42,1]}/>
 <Seat x={side*1.22} z={z}/>
 <Seat x={side*2.02} z={z}/>
 </group>})}
 </group>)}
 <Structure position={[0,.01,-1]} size={[1.05,.035,17]} color="#1b1c1d"/>
 <Strip position={[-.58,.02,-1]} size={[.024,.012,16.6]} color="#ad9b73"/>
 <Strip position={[.58,.02,-1]} size={[.024,.012,16.6]} color="#ad9b73"/>
 <group position={[0,1.58,-8.95]} onClick={onOpen}>
 <Bevel position={[0,0,0]} size={[2.1,1.36,.13]} color="#111c25" metal={.25}/>
 <Label position={[0,.45,.077]} size={.12} color="#d7b877">FINAL XI · PLAYER ID</Label>
 <Label position={[0,.13,.077]} size={.25}>{profile.name}</Label>
 <Label position={[0,-.18,.077]} size={.12} width={1.95}>B.Tech CSE · 2028</Label>
 <Label position={[0,-.43,.077]} size={.1} color="#b3c1c7" width={1.95}>Software engineering · C++ · Cloud</Label>
 </group>
 <pointLight position={[0,2.2,-7]} color="#ffa95e" intensity={7} distance={7}/>
 <pointLight position={[0,2.2,2]} color="#eacfa4" intensity={7} distance={8}/>
 </group>;
}
