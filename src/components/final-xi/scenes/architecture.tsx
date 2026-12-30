"use client";
import {RoundedBox,useTexture} from "@react-three/drei";
import type {ThreeElements} from "@react-three/fiber";
import {createContext,useContext,useMemo,useEffect,useLayoutEffect,useRef,type ReactNode} from "react";
import {CanvasTexture,RepeatWrapping,SRGBColorSpace,BoxGeometry,InstancedMesh,Matrix4,type Texture} from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
type V=[number,number,number];
type Surface="leather"|"wood"|"stone"|"metal";
type Scan={map:Texture;bumpMap:Texture};
const kinds:Surface[]=["wood","leather","stone","metal"];
export const materialUrls=kinds.flatMap(k=>[`/matchday/materials/${k}-albedo.webp`,`/matchday/materials/${k}-height.webp`]);
type MaterialLibrary=(kind:Surface,u:number,v:number)=>Scan;
const Materials=createContext<MaterialLibrary|null>(null);

/** Actual CC0 surface scans, shared by all interiors. Never generate random
 * faux grain in the client; retain the measured pigment and relief detail. */
export function InteriorMaterials({children}:{children:ReactNode}){
 const textures=useTexture(materialUrls);
 const library=useMemo(()=>{
  const cache=new Map<string,Scan>();
  const get:MaterialLibrary=(kind,u,v)=>{
   const key=`${kind}:${u}:${v}`,existing=cache.get(key);if(existing)return existing;
   const i=kinds.indexOf(kind)*2;
   const pair=textures.slice(i,i+2).map((source,j)=>{
    const t=source.clone();t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(u,v);
    t.colorSpace=j===0?SRGBColorSpace:"";t.anisotropy=8;t.needsUpdate=true;return t;
   });
   const scan={map:pair[0],bumpMap:pair[1]};cache.set(key,scan);return scan;
  };
  return {get,cache};
 },[textures]);
 useEffect(()=>()=>{library.cache.forEach(s=>{s.map.dispose();s.bumpMap.dispose()});library.cache.clear();},[library]);
 return <Materials.Provider value={library.get}>{children}</Materials.Provider>;
}
export function useSurface(kind:Surface,size:V){
 const library=useContext(Materials);
 const dims=[...size].sort((a,b)=>b-a);
 // Texture repeat has physical units. Wood veneer is laid along the panel;
 // upholstery has smaller grain than concrete and painted metal.
 const repeats=kind==="leather"?3:kind==="wood"?1.1:kind==="metal"?.8:.65;
 const u=Math.min(24,Math.max(1,Math.round(dims[0]*repeats)));
 const v=Math.min(24,Math.max(1,Math.round(dims[1]*repeats)));
 return library?.(kind,u,v);
}
const relief:Record<Surface,number>={wood:.0018,leather:.0009,stone:.0055,metal:.0007};
export function Structure({position,size,color="#454341",metal=0,roughness=.65,rotation,cast=false,surface}:{position:V;size:V;color?:string;metal?:number;roughness?:number;rotation?:V;cast?:boolean;surface?:Surface}){
 const kind=surface??(metal>.3?"metal":"stone"),scan=useSurface(kind,size);
 return <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={Math.max(.24,roughness)} {...scan} bumpScale={relief[kind]}/></mesh>;
}
export function Bevel({position,size,color="#32363b",metal=0,rough=.62,radius=.045,surface}:{position:V;size:V;color?:string;metal?:number;rough?:number;radius?:number;surface?:Surface}){
 const kind=surface??(metal>.3?"metal":"stone"),scan=useSurface(kind,size);
 return <RoundedBox position={position} args={size} radius={radius} smoothness={4} castShadow receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={Math.max(.28,rough)} {...scan} bumpScale={relief[kind]}/></RoundedBox>;
}
export function Strip({position,size,color="#e2e0d6"}:{position:V;size:V;color?:string}){
 return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={.75} roughness={.55}/></mesh>;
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
  <Bevel position={[0,0,0]} size={[width,height,.10]} color="#747b7e" metal={.65} radius={.025}/>
  <Bevel position={[0,0,.055]} size={[width-.07,height-.055,.035]} color="#2a3032" metal={.18} radius={.015}/>
  <Label position={[0,0,.085]} width={width-.16} size={size} maxHeight={height-.075} maxLines={1} color={color}>{children}</Label>
 </group>;
}
export function Floor({width,length,color="#777772",position=[0,-.07,0],tileSize=0,roughness=.70}:{width:number;length:number;color?:string;position?:V;tileSize?:number;roughness?:number}){
 const library=useContext(Materials),scan=library?.("stone",Math.max(1,Math.round(width/1.9)),Math.max(1,Math.round(length/1.9)));
 return <mesh position={position} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[width,length]}/><meshStandardMaterial color={color} {...scan} bumpScale={.0045} metalness={0} roughness={roughness} onBeforeCompile={shader=>{if(tileSize<=0)return;shader.uniforms.xiTileSize={value:tileSize};shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 xiFloor;").replace("#include <begin_vertex>","#include <begin_vertex>\nxiFloor=position.xy;");shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 xiFloor; uniform float xiTileSize;").replace("#include <map_fragment>", "#include <map_fragment>\nvec2 edge=0.5-abs(fract(xiFloor/xiTileSize+0.5)-0.5);float joint=min(edge.x,edge.y)*xiTileSize;float aa=max(fwidth(joint),0.001);float mask=smoothstep(0.002-aa,0.004+aa,joint);vec2 tile=floor(xiFloor/xiTileSize+0.5);float variation=0.97+0.055*fract(sin(dot(tile,vec2(19.19,87.11)))*43758.5);diffuseColor.rgb*=mix(0.64,variation,mask);");}} customProgramCacheKey={()=>tileSize>0?"xi-floor-tiles":"xi-floor-continuous"}/></mesh>;
}
export function Glass(props:ThreeElements["mesh"]){return <mesh {...props}><boxGeometry args={[1,1,.02]}/><meshPhysicalMaterial color="#edf3f3" transparent opacity={.055} roughness={.12} metalness={.05} clearcoat={1} clearcoatRoughness={.07} depthWrite={false}/></mesh>}
export function WallPanel({position,size,color="#252b32"}:{position:V;size:V;color?:string}){return <><Structure position={position} size={size} color={color} roughness={.48}/><Strip position={[position[0],position[1]+size[1]/2-.035,position[2]+size[2]/2+.009]} size={[size[0]-.12,.018,.018]}/></>}

/** Repeated decorative parts share one draw call and geometry/material allocation. */
export function BatchPart({positions,size,color,metal=0,rough=.58,surface="stone",radius=0,shadow=true}:{positions:V[];size:V;color:string;metal?:number;rough?:number;surface?:Surface;radius?:number;shadow?:boolean}){
 const ref=useRef<InstancedMesh>(null);
 const geo=useMemo(()=>radius>0?new RoundedBoxGeometry(...size,3,Math.min(radius,...size.map(v=>v/2))):new BoxGeometry(...size),[size,radius]);
 const scan=useSurface(surface,size);
 useLayoutEffect(()=>{const m=ref.current;if(!m)return;const matrix=new Matrix4();positions.forEach((p,i)=>{matrix.makeTranslation(...p);m.setMatrixAt(i,matrix);});m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();},[positions]);
 useEffect(()=>()=>geo.dispose(),[geo]);
 return <instancedMesh ref={ref} args={[geo,undefined,positions.length]} castShadow={shadow} receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={Math.max(.30,rough)} {...scan} bumpScale={relief[surface]}/></instancedMesh>;
}
