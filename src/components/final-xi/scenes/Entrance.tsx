"use client";
import {TrackLights,CeilingBaffles,WallBase,FloorRunner,PhotoFrame,EquipmentCase} from "./InteriorDetails";
import {ClubCrest,Pennant,TacticsBoard,FramedKit} from "./FootballDecor";
import {Structure,Strip,Label,Floor,WallPanel,Signboard} from "./architecture";
import WalkDoor from "./WalkDoor";
import {languageNames} from "../content";
export default function Entrance({onSelect,walking=false,arriving=false,connected=false,entryConnected=false}:{onSelect:(id:string)=>void;walking?:boolean;arriving?:boolean;connected?:boolean;entryConnected?:boolean}){
 const displays=[{id:"languages",title:"LANGUAGES",body:languageNames.join(" / ")},{id:"systems",title:"SYSTEMS & CLOUD",body:"Linux · AWS · Docker · Networks"},{id:"education",title:"EDUCATION",body:"PCU · 2028 · CGPA 8.65/10"},{id:"opensource",title:"OPEN SOURCE",body:"OneBusAway · kgateway · Cacti · FDC3 · Diomede"}];
 return <group><Floor width={10} length={21} color="#a4a49d" tileSize={1.2} position={[0,-.03,-3]}/>
 {[-1,1].map(side=><Structure key={side} position={[side*3.08,1.85,7.5]} size={[3.84,3.8,.25]} color="#343b41"/>)}
 <Structure position={[0,3.37,7.5]} size={[2.32,.84,.25]} color="#343b41"/>
 <WalkDoor position={[0,0,7.33]} rotation={Math.PI} open={arriving} through={entryConnected} label="TEAM BUS" exteriorHandles/>
 {/* The exterior sign is mounted beyond the front wall, not embedded into it. */}
 <Signboard position={[0,3.26,7.68]} width={3.06} height={.38} size={.205} color="#ecf4e9">STADIUM ENTRANCE</Signboard>
 <Strip position={[0,3.55,7.70]} size={[3.12,.055,.08]} color="#e9f1e5"/>
 {[-1,1].map(side=><group key={side}><Structure position={[side*1.46,1.53,7.68]} size={[.21,3.06,.20]} color="#66716e" metal={.55}/><Strip position={[side*1.40,1.54,7.80]} size={[.035,2.68,.045]} color="#dbe5d6"/></group>)}
 {Array.from({length:11},(_,i)=>Math.abs(-4.5+i*.9)<1.4?null:<Structure key={i} position={[-4.5+i*.9,1.8,7.32]} size={[.035,3.4,.035]} color="#747675" metal={.32}/>)}
 <Structure position={[0,3.7,-3]} size={[10,.25,21]} color="#292c30"/>
 {[-1,1].map(side=><group key={side}><Structure position={[side*5,1.85,-3]} size={[.24,3.8,21]} color="#a29e94"/>
 <Structure position={[side*4.84,.17,-3]} size={[.18,.34,21]} color="#151c23" metal={.3}/>
 {Array.from({length:7},(_,i)=><group key={i}><Structure position={[side*4.72,1.85,6-i*3]} size={[.38,3.7,.26]} color="#20272c"/><Strip position={[side*4.5,3.44,6-i*3]} size={[.05,.05,2.35]}/></group>)}</group>)}
 {Array.from({length:6},(_,i)=><group key={i}><Structure position={[0,3.36,5-i*3.1]} size={[10,.28,.25]} color="#222a2f" metal={.5}/><Strip position={[0,3.19,5-i*3.1]} size={[6.5,.035,.075]} color="#e7dabc"/></group>)}
 {displays.map((d,i)=>{const side=i%2?1:-1,z=1.5-Math.floor(i/2)*5.5;return <group key={d.id} position={[side*4.72,1.86,z]} rotation={[0,-side*Math.PI/2,0]} onClick={()=>onSelect(d.id)}>
 <WallPanel position={[0,0,0]} size={[3.8,2,.12]} color="#262c2c"/>
 <Label position={[0,.54,.105]} size={.22} width={3.3} maxHeight={.27} maxLines={1} color="#dfc58f">{d.title}</Label><Label position={[0,-.03,.105]} size={.17} width={3.2} maxHeight={.40} maxLines={2}>{d.body}</Label><Label position={[0,-.65,.105]} size={.12} width={3.2} maxHeight={.18} maxLines={1} color="#9abad0">OPEN DISPLAY</Label>
 </group>})}
 {[-1,1].map(side=><Structure key={side} position={[side*3.08,1.85,-13.4]} size={[3.84,3.85,.22]} color="#20272b"/>)}
 <Structure position={[0,3.44,-13.4]} size={[2.32,.68,.22]} color="#20272b"/>
 <WalkDoor position={[0,0,-13.25]} open={walking} through={connected} label="TROPHY MUSEUM"/>
 <pointLight position={[0,3.1,-5]} intensity={18} color="#edd2aa" distance={15}/>
 <group>{[-1,1].map(side=><group key={side} rotation={[0,-side*Math.PI/2,0]} position={[side*4.56,2.05,0]}><Pennant position={[-side*1.25,0,0]} scale={.91}/><TacticsBoard position={[side*4.8,0,0]}/></group>)}<ClubCrest position={[-3.2,2.2,-13.15]} scale={1.15}/><FramedKit position={[3.2,2.1,-13.15]} scale={.95}/></group>
 <CeilingBaffles width={8.7} length={19.1} y={3.49} z={-3} rows={16}/><TrackLights width={8.1} length={18.4} y={3.30} z={-3} rows={7}/>
 <WallBase halfWidth={4.64} length={20.2} z={-3} height={.68}/><FloorRunner width={2.7} length={18.5} z={-2.45} color="#28363b"/>
 {[-1,1].map(side=><group key={side}><PhotoFrame position={[side*4.55,2.25,-10.8]} rotation={[0,-side*Math.PI/2,0]} width={1.9} height={1.09}/><EquipmentCase position={[side*3.7,0,-11.8]} rotation={[0,-side*Math.PI/2,0]} scale={.85}/></group>)}
 <pointLight position={[0,3.1,4]} intensity={16} color="#c1d8f2" distance={14}/>
 </group>;
}
