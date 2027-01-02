"use client";
import WalkDoor from "./WalkDoor";
import {TrackLights,CeilingBaffles,WallBase,FloorRunner,PhotoFrame,EquipmentCase,PortalPitch} from "./InteriorDetails";
import {ClubCrest,Pennant,Scarf,FramedKit} from "./FootballDecor";
import {Floor,Structure,Strip,Label,Bevel,Signboard} from "./architecture";
export default function Tunnel({onSelect,walking=false,arriving=false,entryConnected=false}:{onSelect:(id:string)=>void;walking?:boolean;arriving?:boolean;entryConnected?:boolean}){
 return <group><Floor width={7.4} length={24} color="#83857f" tileSize={1.0} position={[0,-.03,-4]}/>
 {[-1,1].map(side=><Structure key={side} position={[side*2.48,1.85,8]} size={[2.64,3.75,.22]} color="#31393e"/>)}
 <Structure position={[0,3.37,8]} size={[2.32,.84,.22]} color="#31393e"/>
 <WalkDoor position={[0,0,7.84]} rotation={Math.PI} open={arriving} through={entryConnected} label="LOCKER ROOM" arrivalLabel="PLAYER TUNNEL"/>
 <Strip position={[0,3.49,7.76]} size={[6.7,.04,.05]}/>
 <Structure position={[0,3.7,-4]} size={[7.6,.22,24]} color="#1c2327"/>
 {[-1,1].map(side=><group key={side}>
 <Structure position={[side*3.8,1.83,-4]} size={[.24,3.75,24]} color="#777c79"/>
 <Structure position={[side*3.63,.42,-4]} size={[.13,.84,24]} color="#20292f"/>
 <Structure position={[side*3.6,.88,-4]} size={[.032,.022,23.8]} color="#8f9691" metal={.72}/>
 {Array.from({length:8},(_,i)=><group key={i}><Structure position={[side*3.54,1.85,6-i*2.8]} size={[.24,3.65,.23]} color="#1d292d" metal={.18}/><Strip position={[side*3.4,3.45,6-i*2.8]} size={[.045,.035,2.35]}/></group>)}
 </group>)}
 <PortalPitch/>
 <Strip position={[0,3.56,-15.65]} size={[7.2,.08,.10]} color="#f0f3ff"/>

 {["resume","github","linkedin","contact"].map((id,i)=><group key={id} position={[i%2?3.43:-3.43,1.87,1-Math.floor(i/2)*5]} rotation={[0,i%2?-Math.PI/2:Math.PI/2,0]} onClick={()=>onSelect(id)}>
 <Bevel position={[0,0,0]} size={[2.4,1.35,.10]} color="#16242e" metal={.35} radius={.035}/><Bevel position={[0,0,.052]} size={[2.24,1.16,.025]} color="#203745" metal={.25} radius={.015}/><Label position={[0,.20,.088]} size={.18} width={2.12} maxHeight={.25} maxLines={1} color="#e8d4a4">{id.toUpperCase()}</Label><Label position={[0,-.25,.088]} size={.105} width={2.05} maxHeight={.18} maxLines={1} color="#b8cddb">VIEW DETAILS</Label>
 </group>)}
 <pointLight position={[0,2.8,-14]} intensity={35} color="#c7dcff" distance={17}/>
 {[-1,1].map(side=><group key={side}><Pennant position={[side*3.42,2.14,4.9]} rotation={[0,-side*Math.PI/2,0]}/><FramedKit position={[side*3.42,2.0,-7.4]} rotation={[0,-side*Math.PI/2,0]} scale={.87}/><Scarf position={[side*3.42,2.55,-11.5]} rotation={[0,-side*Math.PI/2,0]}/><ClubCrest position={[side*3.42,1.65,-11.5]} rotation={[0,-side*Math.PI/2,0]} scale={.65}/></group>)}
 <CeilingBaffles width={6.8} length={22.5} y={3.5} z={-4} rows={16}/><TrackLights width={6.8} length={22} y={3.34} z={-4} rows={9}/>
 <WallBase halfWidth={3.50} length={23.3} z={-4} height={.70}/><FloorRunner width={2.78} length={23.2} z={-4.2} color="#182f36"/>
 {[-1,1].map(s=><group key={s}><PhotoFrame position={[s*3.39,2.05,-9.5]} rotation={[0,-s*Math.PI/2,0]} width={1.32} height={.86}/><EquipmentCase position={[s*2.9,0,-13.15]} rotation={[0,-s*Math.PI/2,0]} scale={.83}/><Structure position={[s*3.53,1.78,-15.7]} size={[.34,3.56,.70]} color="#1f2d37" metal={.34}/><Strip position={[s*3.31,1.75,-15.36]} size={[.045,3.23,.06]} color="#f2e4c6"/></group>)}<Structure position={[0,3.48,-15.7]} size={[7.3,.33,.7]} color="#202e36" metal={.3}/>
 <Signboard position={[0,3.14,-6.3]} width={4.0} height={.36} size={.21}>FIRST TEAM · MATCHDAY</Signboard>
 {[-1,1].map(side=><Structure key={side} position={[side*2.42,1.55,-15.5]} size={[2.52,3.1,.20]} color="#26353d"/>)}
 <WalkDoor position={[0,0,-15.37]} open={walking} label="THE PITCH" through/>
 <pointLight position={[0,2.8,3]} intensity={12} color="#eacfa7" distance={13}/>
 </group>;
}
