"use client";
import {RoundedBox} from "@react-three/drei";
import type {ThreeElements} from "@react-three/fiber";
import {useMemo,useEffect} from "react";
import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from "three";
type V=[number,number,number];
export function Structure({position,size,color="#454341",metal=0,roughness=.65,rotation,cast=false}:{position:V;size:V;color?:string;metal?:number;roughness?:number;rotation?:V;cast?:boolean}){
 return <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={roughness}/></mesh>;
}
export function Bevel({position,size,color="#32363b",metal=0,rough=.62,radius=.045}:{position:V;size:V;color?:string;metal?:number;rough?:number;radius?:number}){
 return <RoundedBox position={position} args={size} radius={radius} smoothness={3} castShadow receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={rough}/></RoundedBox>;
}
export function Strip({position,size,color="#dec89d"}:{position:V;size:V;color?:string}){
 return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.6}/></mesh>;
}
export function Label({children,position,size=.16,color="#f5e4c2",rotation=[0,0,0],width=3}:{children:string;position:V;size?:number;color?:string;rotation?:V;width?:number}){
 const label=useMemo(()=>{
  const c=document.createElement("canvas");c.width=1024;c.height=512;const ctx=c.getContext("2d")!;
  const font=Math.min(115,Math.max(30,size/width*1024));ctx.font=`600 ${font}px Arial`;ctx.fillStyle=color;ctx.textAlign="center";ctx.textBaseline="middle";
  const words=children.split(" "),lines:string[]=[];let line="";
  for(const w of words){const next=line?line+" "+w:w;if(ctx.measureText(next).width>990&&line){lines.push(line);line=w;}else line=next;}
  if(line)lines.push(line);const h=Math.min(500,Math.max(font*1.3,lines.length*font*1.25));c.height=Math.ceil(h);ctx.font=`600 ${font}px Arial`;ctx.fillStyle=color;ctx.textAlign="center";ctx.textBaseline="middle";lines.forEach((l,i)=>ctx.fillText(l,512,h/2+(i-(lines.length-1)/2)*font*1.18,1000));
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;return {t,height:width*c.height/c.width};
 },[children,color,size,width]);
 useEffect(()=>()=>label.t.dispose(),[label]);
 return <mesh position={position} rotation={rotation}><planeGeometry args={[width,label.height]}/><meshBasicMaterial map={label.t} transparent depthWrite={false} toneMapped={false}/></mesh>;
}
export function Floor({width,length,color="#4b4945",position=[0,-.07,0]}:{width:number;length:number;color?:string;position?:V}){
 const map=useMemo(()=>{const c=document.createElement("canvas");c.width=c.height=256;const ctx=c.getContext("2d")!;let n=42;ctx.fillStyle="#aaa8a3";ctx.fillRect(0,0,256,256);for(let i=0;i<9500;i++){n=(n*16807)%2147483647;const x=n%256;n=(n*16807)%2147483647;const y=n%256;ctx.fillStyle=i%2?"#ffffff11":"#11111113";ctx.fillRect(x,y,1+(i%3),1+(i%2));}ctx.strokeStyle="#36363833";ctx.lineWidth=2;ctx.strokeRect(0,0,256,256);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(width/1.4,length/1.4);t.anisotropy=8;return t;},[width,length]);
 useEffect(()=>()=>map.dispose(),[map]);
 return <mesh position={position} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[width,length]}/><meshStandardMaterial color={color} map={map} metalness={.18} roughness={.43}/></mesh>;
}
export function Glass(props:ThreeElements["mesh"]){return <mesh {...props}><boxGeometry args={[1,1,.02]}/><meshPhysicalMaterial color="#ccdde5" transparent opacity={.085} roughness={.09} metalness={.12} depthWrite={false}/></mesh>}
export function WallPanel({position,size,color="#252b32"}:{position:V;size:V;color?:string}){return <><Structure position={position} size={size} color={color} roughness={.48}/><Strip position={[position[0],position[1]+size[1]/2-.035,position[2]+size[2]/2+.009]} size={[size[0]-.12,.018,.018]}/></>}
