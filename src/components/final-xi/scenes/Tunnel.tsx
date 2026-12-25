"use client";
import {useTexture} from "@react-three/drei";
import {Floor,Structure,Strip,Label} from "./architecture";
export default function Tunnel({onSelect}:{onSelect:(id:string)=>void}){
 const stadium=useTexture("/matchday/night-arena.webp");
 return <group><Floor width={7.4} length={24} color="#383b3d" position={[0,-.03,-4]}/>
 <Structure position={[0,1.85,8]} size={[7.6,3.75,.22]} color="#31393e"/>
 <Structure position={[0,1.46,7.86]} size={[3.3,2.9,.18]} color="#1b252b" metal={.35}/>
 <Label position={[0,3.1,7.72]} rotation={[0,Math.PI,0]} size={.16}>DRESSING ROOM</Label>
 <Strip position={[0,3.49,7.76]} size={[6.7,.04,.05]}/>
 <Structure position={[0,3.7,-4]} size={[7.6,.22,24]} color="#1c2327"/>
 {[-1,1].map(side=><group key={side}>
 <Structure position={[side*3.8,1.83,-4]} size={[.24,3.75,24]} color="#383e40"/>
 <Structure position={[side*3.63,.42,-4]} size={[.13,.84,24]} color="#20292f"/>
 <Strip position={[side*3.6,.88,-4]} size={[.032,.022,23.8]} color="#cfbc89"/>
 {Array.from({length:8},(_,i)=><group key={i}><Structure position={[side*3.54,1.85,6-i*2.8]} size={[.24,3.65,.23]} color="#1d292d" metal={.18}/><Strip position={[side*3.4,3.45,6-i*2.8]} size={[.045,.035,2.35]}/></group>)}
 </group>)}
 <mesh position={[0,1.85,-15.95]}><planeGeometry args={[7.4,3.7]}/><meshBasicMaterial map={stadium} color="#e3ebef"/></mesh>
 <Strip position={[0,3.56,-15.65]} size={[7.2,.08,.10]} color="#f0f3ff"/>
 <Label position={[0,3.22,-15.45]} size={.22}>THE PITCH</Label>
 {["resume","github","linkedin","contact"].map((id,i)=><group key={id} position={[i%2?3.43:-3.43,1.87,1-Math.floor(i/2)*5]} rotation={[0,i%2?-Math.PI/2:Math.PI/2,0]} onClick={()=>onSelect(id)}>
 <Structure position={[0,0,0]} size={[2.4,1.35,.08]} color="#16242e" metal={.35}/><Label position={[0,.20,.065]} size={.18} color="#e8d4a4">{id.toUpperCase()}</Label><Label position={[0,-.25,.065]} size={.105} color="#b8cddb">ACCESS ↗</Label>
 </group>)}
 <pointLight position={[0,2.8,-14]} intensity={35} color="#c7dcff" distance={17}/>
 <pointLight position={[0,2.8,3]} intensity={12} color="#eacfa7" distance={13}/>
 </group>;
}
