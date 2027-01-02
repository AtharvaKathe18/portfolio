"use client";

import {useEffect,useMemo} from "react";
import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from "three";
import {BatchPart,Strip} from "./architecture";

type V=[number,number,number];
/** Bespoke textile aisle and discreet wayfinding details. All repeating trim
 * is instanced; the finish remains light enough for the balanced renderer. */
export default function CoachCabinFinishes(){
 const textile=useMemo(()=>{
  const c=document.createElement("canvas");c.width=128;c.height=128;
  const ctx=c.getContext("2d");if(!ctx)throw new Error("Coach textile canvas unavailable");
  ctx.fillStyle="#343b43";ctx.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=4)for(let x=0;x<128;x+=4){
   ctx.fillStyle=(Math.floor(x/4)+Math.floor(y/4))%2?"#404851":"#2f353d";
   ctx.fillRect(x,y,3,2);
   ctx.fillStyle="#485058";ctx.fillRect(x+1,y+3,1,1);
  }
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;
  t.repeat.set(4,48);t.anisotropy=8;return t;
 },[]);
 useEffect(()=>()=>textile.dispose(),[textile]);
 const footlights=useMemo<V[]>(()=>[-1,1].flatMap(side=>Array.from({length:8},(_,i):V=>[side*.725,.04,5.9-i*1.83])).filter(p=>!(p[0]>0&&p[2]<-6.8)),[]);
 return <group>
  <mesh position={[0,.022,-1]} rotation={[-Math.PI/2,0,0]} receiveShadow>
   <planeGeometry args={[1.405,16.86]}/>
   <meshStandardMaterial map={textile} roughness={.98} metalness={0}/>
  </mesh>
  {[-1,1].map(side=><group key={side}>
   {/* Warm indirect light in the existing ceiling cove, not a new hanging fixture. */}
   <Strip position={[side*1.41,2.456,-1]} size={[.024,.007,16.65]} color="#ffe6bc"/>
   <mesh position={[side*.69,.026,-1]} receiveShadow>
    <boxGeometry args={[.017,.009,16.8]}/>
    <meshStandardMaterial color="#a59981" roughness={.53} metalness={.26}/>
   </mesh>
  </group>)}
  <BatchPart positions={footlights} size={[.035,.018,.18]} color="#c4b89c" metal={.28} rough={.58} surface="metal" radius={.006} shadow={false}/>
 </group>;
}
