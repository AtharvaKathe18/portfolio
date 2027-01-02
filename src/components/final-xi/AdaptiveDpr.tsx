"use client";
import {useFrame,useThree} from "@react-three/fiber";
import {useEffect,useRef} from "react";
/** Only render resolution changes; camera, textures, geometry and quality setting stay intact. */
export default function AdaptiveDpr({high,supersample=false,coach=false,moving=false}:{high:boolean;supersample?:boolean;coach?:boolean;moving?:boolean}){
 const {setDpr}=useThree();
 const sample=useRef({elapsed:0,frames:0,warm:0,cooldown:0,dpr:1});
 useEffect(()=>{const dpr=moving?.85:coach?1:Math.min(high?1.5:1.15,Math.max(window.devicePixelRatio||1,high&&supersample?1.25:1));sample.current={elapsed:0,frames:0,warm:0,cooldown:0,dpr};setDpr(dpr);},[high,setDpr,supersample,coach,moving]);
 useFrame((_,dt)=>{
  if(moving)return;
  const s=sample.current;if(document.hidden||(coach&&dt>.25)){s.elapsed=0;s.frames=0;return;}
  s.warm+=dt;if(s.warm<2)return;if(s.cooldown>0){s.cooldown-=dt;return;}
  s.elapsed+=dt;s.frames++;
  if(s.elapsed<2.5)return;
  const fps=s.frames/s.elapsed,max=coach?(high?1.25:1):Math.min(high?1.5:1.15,Math.max(window.devicePixelRatio||1,high&&supersample?1.25:1)),min=coach?.75:Math.min(max,high&&supersample?1:high?1.25:1);
  const next=fps<28?Math.max(min,s.dpr-.25):fps>54?Math.min(max,s.dpr+.25):s.dpr;
  s.elapsed=0;s.frames=0;if(Math.abs(next-s.dpr)>.05){s.dpr=next;setDpr(next);s.cooldown=5;}
 });
 return null;
}
