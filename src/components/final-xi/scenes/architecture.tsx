"use client";
import {RoundedBox} from "@react-three/drei";
import type {ThreeElements} from "@react-three/fiber";
import {useMemo,useEffect,useLayoutEffect,useRef} from "react";
import {CanvasTexture,RepeatWrapping,SRGBColorSpace,BoxGeometry,InstancedMesh,Matrix4} from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
type V=[number,number,number];
type Surface="leather"|"wood"|"stone"|"metal";
const surfaces=new Map<Surface,CanvasTexture>();
const tiledSurfaces=new Map<string,CanvasTexture>();
// Small, shared linear-data maps: micro-relief responds to real lighting at close range.
function surfaceMap(kind:Surface){
 const existing=surfaces.get(kind);if(existing)return existing;
 const c=document.createElement("canvas");c.width=c.height=512;const ctx=c.getContext("2d")!;
 const data=ctx.createImageData(512,512);let seed=32771;
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  seed=(seed*16807)%2147483647;const noise=seed/2147483647-.5;
  const grain=kind==="wood"?Math.sin(x*.16+Math.sin(y*.021)*2.4+Math.sin(x*.045)*3)*.22+Math.sin(x*.82+y*.007)*.07:kind==="metal"?Math.sin(y*1.7)*.1:kind==="leather"?Math.sin(x*1.1)*Math.cos(y*1.21)*.08:Math.sin(x*.05)*Math.sin(y*.08)*.08;
  const v=Math.round(128+255*(grain+noise*(kind==="stone"?.25:.12)));const i=(y*512+x)*4;
  data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;
 }
 ctx.putImageData(data,0,0);const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=8;surfaces.set(kind,t);return t;
}

// World-scale relief avoids stretching a single grain across an entire corridor wall.
function tiledSurface(kind:Surface,size:V){
 const dims=[...size].sort((a,b)=>b-a),u=Math.max(1,Math.round(dims[0]*1.3)),v=Math.max(1,Math.round(dims[1]*1.3));
 const key=kind+":"+u+":"+v;const existing=tiledSurfaces.get(key);if(existing)return existing;
 const t=surfaceMap(kind).clone();t.repeat.set(Math.min(u,30),Math.min(v,30));t.needsUpdate=true;tiledSurfaces.set(key,t);return t;
}

export function Structure({position,size,color="#454341",metal=0,roughness=.65,rotation,cast=false,surface}:{position:V;size:V;color?:string;metal?:number;roughness?:number;rotation?:V;cast?:boolean;surface?:Surface}){
 const texture=tiledSurface(surface??(metal>.3?"metal":"stone"),size);
 return <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={roughness} bumpMap={texture} bumpScale={surface==="wood"?.025:metal>.3?.008:.017}/></mesh>;
}
export function Bevel({position,size,color="#32363b",metal=0,rough=.62,radius=.045,surface}:{position:V;size:V;color?:string;metal?:number;rough?:number;radius?:number;surface?:Surface}){
 const texture=tiledSurface(surface??(metal>.3?"metal":"wood"),size);
 return <RoundedBox position={position} args={size} radius={radius} smoothness={4} castShadow receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={rough} bumpMap={texture} bumpScale={surface==="leather"?.018:.012}/></RoundedBox>;
}
export function Strip({position,size,color="#dec89d"}:{position:V;size:V;color?:string}){
 return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.6}/></mesh>;
}
export function Label({children,position,size=.16,color="#f5e4c2",rotation=[0,0,0],width=3,maxHeight,maxLines=3}:{children:string;position:V;size?:number;color?:string;rotation?:V;width?:number;maxHeight?:number;maxLines?:number}){
 const label=useMemo(()=>{
  const c=document.createElement("canvas");c.width=1024;c.height=512;const ctx=c.getContext("2d")!;
  const limit=maxHeight?Math.min(510,maxHeight/width*1024):510;
  const wrap=(font:number)=>{ctx.font=`600 ${font}px Arial`;const rows:string[]=[],words=children.split(" ");let row="";for(const w of words){const next=row?row+" "+w:w;if(ctx.measureText(next).width>970&&row){rows.push(row);row=w;}else row=next;}if(row)rows.push(row);return rows;};
  let font=Math.min(408,Math.max(15,size/width*1024)),lines=wrap(font);
  while(font>15&&(lines.length>maxLines||lines.length*font*1.24>limit)){font-=2;lines=wrap(font);}
  if(lines.length>maxLines){lines=lines.slice(0,maxLines);lines[maxLines-1]+="…";}
  const h=Math.ceil(Math.min(510,limit,Math.max(font*1.25,lines.length*font*1.24)));
  c.height=Math.max(1,h);ctx.font=`600 ${font}px Arial`;ctx.fillStyle=color;ctx.textAlign="center";ctx.textBaseline="middle";
  lines.forEach((l,i)=>ctx.fillText(l,512,h/2+(i-(lines.length-1)/2)*font*1.16,970));
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;return {t,height:width*c.height/c.width};
 },[children,color,size,width,maxHeight,maxLines]);
 useEffect(()=>()=>label.t.dispose(),[label]);
 return <mesh position={position} rotation={rotation}><planeGeometry args={[width,label.height]}/><meshBasicMaterial map={label.t} transparent depthWrite={false} toneMapped={false}/></mesh>;
}
/** Wall-mounted signage: a solid face, a separate readable lettering plane,
 * and deliberate clearance between the border and the text. */
export function Signboard({children,position,width,height,size,rotation=[0,0,0],color="#f7e5bb"}:{children:string;position:V;width:number;height:number;size:number;rotation?:V;color?:string}){
 return <group position={position} rotation={rotation}>
  <Bevel position={[0,0,0]} size={[width,height,.10]} color="#b09a6e" metal={.65} radius={.025}/>
  <Bevel position={[0,0,.055]} size={[width-.07,height-.055,.035]} color="#14252f" metal={.18} radius={.015}/>
  <Label position={[0,0,.085]} width={width-.16} size={size} maxHeight={height-.075} maxLines={1} color={color}>{children}</Label>
 </group>;
}
export function Floor({width,length,color="#4b4945",position=[0,-.07,0]}:{width:number;length:number;color?:string;position?:V}){
 const map=useMemo(()=>{const c=document.createElement("canvas");c.width=c.height=256;const ctx=c.getContext("2d")!;let n=42;ctx.fillStyle="#aaa8a3";ctx.fillRect(0,0,256,256);for(let i=0;i<9500;i++){n=(n*16807)%2147483647;const x=n%256;n=(n*16807)%2147483647;const y=n%256;ctx.fillStyle=i%2?"#ffffff11":"#11111113";ctx.fillRect(x,y,1+(i%3),1+(i%2));}ctx.strokeStyle="#36363833";ctx.lineWidth=2;ctx.strokeRect(0,0,256,256);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(width/1.4,length/1.4);t.anisotropy=8;return t;},[width,length]);
 useEffect(()=>()=>map.dispose(),[map]);
 return <mesh position={position} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[width,length]}/><meshStandardMaterial color={color} map={map} bumpMap={map} bumpScale={.045} metalness={.09} roughness={.59}/></mesh>;
}
export function Glass(props:ThreeElements["mesh"]){return <mesh {...props}><boxGeometry args={[1,1,.02]}/><meshPhysicalMaterial color="#ccdde5" transparent opacity={.085} roughness={.09} metalness={.12} depthWrite={false}/></mesh>}
export function WallPanel({position,size,color="#252b32"}:{position:V;size:V;color?:string}){return <><Structure position={position} size={size} color={color} roughness={.48}/><Strip position={[position[0],position[1]+size[1]/2-.035,position[2]+size[2]/2+.009]} size={[size[0]-.12,.018,.018]}/></>}

/** Repeated decorative parts share one draw call and geometry/material allocation. */
export function BatchPart({positions,size,color,metal=0,rough=.58,surface="stone",radius=0,shadow=true}:{positions:V[];size:V;color:string;metal?:number;rough?:number;surface?:Surface;radius?:number;shadow?:boolean}){
 const ref=useRef<InstancedMesh>(null);
 const geo=useMemo(()=>radius>0?new RoundedBoxGeometry(...size,3,Math.min(radius,...size.map(v=>v/2))):new BoxGeometry(...size),[size,radius]);
 const map=tiledSurface(surface,size);
 useLayoutEffect(()=>{const m=ref.current;if(!m)return;const matrix=new Matrix4();positions.forEach((p,i)=>{matrix.makeTranslation(...p);m.setMatrixAt(i,matrix);});m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();},[positions]);
 useEffect(()=>()=>geo.dispose(),[geo]);
 return <instancedMesh ref={ref} args={[geo,undefined,positions.length]} castShadow={shadow} receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={rough} bumpMap={map} bumpScale={surface==="leather"?.018:.012}/></instancedMesh>;
}
