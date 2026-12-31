"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import type { SceneId } from "./content";

type Room = Exclude<SceneId,"pitch">;
type Point = [number,number];
type Exhibit = { id:string; title:string };
const photos = {
  "bus": {
    "title": "Setra S 431 DT - interior front.jpg",
    "author": "Lukas 3z",
    "license": "by-sa",
    "source": "https://commons.wikimedia.org/wiki/File:Setra_S_431_DT_-_interior_front.jpg"
  },
  "entrance": {
    "title": "West Ham FC stadium.jpg",
    "author": "Sustain Health Magazine",
    "license": "by-sa",
    "source": "https://commons.wikimedia.org/wiki/File:West_Ham_FC_stadium.jpg"
  },
  "museum": {
    "title": "Huge trophy cabinet at Museum Mundo Sporting.JPG",
    "author": "Threeohsix",
    "license": "by-sa",
    "source": "https://commons.wikimedia.org/wiki/File:Huge_trophy_cabinet_at_Museum_Mundo_Sporting.JPG"
  },
  "locker": {
    "title": "Hill Dickinson Stadium Everton dressing room 2026.jpg",
    "author": "Tomsk Toffee",
    "license": "by",
    "source": "https://commons.wikimedia.org/wiki/File:Hill_Dickinson_Stadium_Everton_dressing_room_2026.jpg"
  },
  "tunnel": {
    "title": "Players' tunnel at Tottenham Hotspur Stadium, view towards pitch.jpg",
    "author": "Hzh",
    "license": "by-sa",
    "source": "https://commons.wikimedia.org/wiki/File:Players'_tunnel_at_Tottenham_Hotspur_Stadium%2C_view_towards_pitch.jpg"
  }
} as const;
const rooms: Record<Room,{alt:string;heading:string;instruction:string;points:Point[]}> = {
 bus:{alt:"Interior of a Setra touring coach, with leather seats and a central aisle",heading:"Player identity",instruction:"Open the player profile and then continue to the stadium.",points:[[45,49]]},
 entrance:{alt:"London Stadium illuminated at night with spectators arriving",heading:"Technical profile",instruction:"Select an information point to explore Atharva’s background.",points:[[17,79],[38,76],[61,76],[84,79]]},
 museum:{alt:"A real football museum with rows of metal trophies in illuminated glass cabinets",heading:"Certificates and achievements",instruction:"Select a trophy in the photograph or choose an achievement from the list.",points:[[12,16],[28,16],[44,14],[60,17],[72,27],[13,44],[28,42],[43,39],[58,41],[70,48],[12,70],[28,68],[43,65],[58,65],[70,66],[81,56]]},
 locker:{alt:"Everton’s dressing room with hanging football shirts, individual wooden lockers and a bench",heading:"Projects",instruction:"Choose a locker to see the associated software project.",points:[[17,52],[28,51],[39,51],[50,51],[61,51],[72,51],[83,52]]},
 tunnel:{alt:"A football stadium players’ tunnel opening onto the green pitch",heading:"Contact and links",instruction:"Open the contact details or continue to the football challenges.",points:[[15,44],[35,59],[66,59],[85,44]]},
};
export default function PhotoStage({scene,options,selected,discovered,onSelect,onReady}:{scene:Room;options:Exhibit[];selected:string|null;discovered:string[];onSelect:(id:string)=>void;onReady:(scene:SceneId)=>void}){
 const photo=photos[scene], room=rooms[scene];
 const [zoom,setZoom]=useState(1);
 const [offset,setOffset]=useState<Point>([0,0]);
 const drag=useRef<{x:number;y:number;origin:Point}|null>(null);
 const frame=useRef<HTMLDivElement>(null);
 const fit=useRef<HTMLDivElement>(null);
 const clamp=(n:number,limit:number)=>Math.max(-limit,Math.min(limit,n));
 function setScale(next:number){
  const value=Math.max(1,Math.min(2,next));
  setZoom(value);
  if(value===1)setOffset([0,0]);else if(fit.current){setOffset(([x,y])=>[clamp(x,fit.current!.offsetWidth*(value-1)/2),clamp(y,fit.current!.offsetHeight*(value-1)/2)])}
 }
 useEffect(()=>{const r=window.requestAnimationFrame(()=>onReady(scene));return()=>window.cancelAnimationFrame(r)},[scene,onReady]);
 return <div className="xi-photo-stage">
   <div className="xi-photo-main">
    <div className="xi-photo-frame" ref={frame}
      onPointerDown={e=>{if(zoom===1||e.button!==0||(e.target as HTMLElement).closest("button"))return;drag.current={x:e.clientX,y:e.clientY,origin:offset};e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{const d=drag.current;if(!d||!fit.current)return;const w=fit.current.offsetWidth*(zoom-1)/2,h=fit.current.offsetHeight*(zoom-1)/2;setOffset([clamp(d.origin[0]+e.clientX-d.x,w),clamp(d.origin[1]+e.clientY-d.y,h)])}}
      onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}
      style={{cursor:zoom>1?"grab":undefined,touchAction:zoom>1?"none":undefined}}>
     <div ref={fit} className={`xi-photo-picture ${scene==="tunnel"?"wide":""}`} style={{transform:`translate(${offset[0]}px,${offset[1]}px) scale(${zoom})`}}>
      <Image src={`/journey-photography/${scene}.jpg`} alt={room.alt} fill priority unoptimized sizes="(max-width: 700px) 100vw, 75vw" draggable={false} />
      {options.map((item,i)=>{const point=room.points[i];if(!point)return null;return <button key={item.id} className={`xi-photo-marker ${selected===item.id?"selected":""} ${discovered.includes(item.id)?"discovered":""}`} style={{left:`${point[0]}%`,top:`${point[1]}%`}} onClick={()=>onSelect(item.id)} title={item.title} aria-label={`Open ${item.title}`}><span>{discovered.includes(item.id)?<Check size={15}/>:i+1}</span></button>})}
     </div>
    </div>
    <div className="xi-photo-caption"><span>Location photograph · <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a> · <a href={`https://creativecommons.org/licenses/${photo.license}/4.0/`} target="_blank" rel="noreferrer">CC {photo.license==="by"?"BY":"BY-SA"} 4.0</a></span><div className="xi-photo-zoom"><button disabled={zoom<=1} onClick={()=>setScale(zoom-.25)} aria-label="Zoom photo out"><ZoomOut size={17}/></button><button disabled={zoom>=2} onClick={()=>setScale(zoom+.25)} aria-label="Zoom photo in"><ZoomIn size={17}/></button><button onClick={()=>setScale(1)} aria-label="Reset photo view"><RotateCcw size={17}/></button></div></div>
   </div>
   <aside className="xi-photo-exhibits" aria-label={room.heading}>
    <h2>{room.heading}</h2><p>{room.instruction}</p>
    <div className="xi-photo-list">
     {options.map((item,i)=><button key={item.id} onClick={()=>onSelect(item.id)} aria-current={selected===item.id?"true":undefined}><span>{discovered.includes(item.id)?<Check size={15}/>:i+1}</span><b>{item.title}</b><ArrowUpRight size={16}/></button>)}
    </div>
    {scene==="museum"&&<small>The markers open Atharva’s own records; the photographed trophies belong to the venue.</small>}
   </aside>
 </div>
}
