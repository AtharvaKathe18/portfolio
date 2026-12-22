"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  Bone, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial,
  MathUtils, Quaternion, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector3,
} from "three";
import { useGLTF, useTexture } from "@react-three/drei";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import soccer from "./soccer-pack-motion.json";
import goalkeeper from "./keeper-motion.json";

export type Target = { x: number; y: number };
export type Outcome = "GOAL" | "SAVED" | "WIDE" | "POST";
export type Shot = { id: number; target: Target; power: number };
type Phase = "ready" | "runup" | "flight" | "result";
interface MatchState {
  phase: Phase; time: number; kickTime: number; kickIndex:number; shot: Shot | null; outcome: Outcome | null;
  side: -1 | 0 | 1; saveType:keyof typeof soccer.saves | "stretch"; reaction: number; keeperHeight: number; reach: number;
  ball: Vector3; previous: Vector3; impact: Vector3; velocity: Vector3; rebound: Vector3;
  gloves: Vector3[]; chest: Vector3; dispatched: boolean;
}
const WIDTH = 7.32;
const HEIGHT = 2.44;
const RADIUS = .11;
const DISTANCE = 11;
const clamp = MathUtils.clamp;
const seed = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return v - Math.floor(v); };

function texture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 512) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function Turf() {
  const source = useTexture("/matchday/grass-diffuse.webp");
  const grass = useMemo(() => {
    const t=source.clone(); t.colorSpace=SRGBColorSpace;
    t.wrapS=t.wrapT=RepeatWrapping; t.repeat.set(68/1.65,6.3/1.65);t.anisotropy=12;
    return t;
  },[source]);
  useEffect(() => () => grass.dispose(), [grass]);
  const lines: [number, number, number, number][] = [
    [0, 0, 68, .09], [-34, 50, .09, 100], [34, 50, .09, 100],
    [0, 16.5, 40.32, .09], [-20.16, 8.25, .09, 16.5], [20.16, 8.25, .09, 16.5],
    [0, 5.5, 18.32, .09], [-9.16, 2.75, .09, 5.5], [9.16, 2.75, .09, 5.5],
  ];
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.035, 49]} receiveShadow>
      <planeGeometry args={[78, 114]} /><meshStandardMaterial color="#244c28" roughness={1} />
    </mesh>
    {Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[0, 0, -2 + i * 6.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[68, 6.3]} /><meshStandardMaterial map={grass} color={i % 2 ? "#a7b6a2" : "#c6d0b9"} roughness={.96} bumpMap={grass} bumpScale={.018}/>
    </mesh>)}
    {lines.map(([x,z,w,l], i) => <mesh key={i} position={[x,.016,z]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[w,l]}/><meshStandardMaterial color="#e9eee2" roughness={.9}/>
    </mesh>)}
    <mesh position={[0,.02,11]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.10,24]}/><meshBasicMaterial color="#f8faf0"/></mesh>
    <mesh position={[0,.02,11]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[9.10,9.19,80,1,Math.PI/2-.925,1.85]}/><meshBasicMaterial color="#eff1e8"/>
    </mesh>
  </group>;
}

function Goal({ state }: { state: MutableRefObject<MatchState> }) {
  const geo = useMemo(() => {
    const vertices: number[] = [];
    const line = (a: number[], b: number[]) => {
      const steps=Math.max(1,Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))/.14));
      for(let i=0;i<steps;i++)for(const f of [i/steps,(i+1)/steps])vertices.push(...a.map((v,j)=>v+(b[j]-v)*f));
    };
    const zAt = (y: number) => -2.15 + y / HEIGHT * .68;
    const w = WIDTH / 2;
    for (let i=0; i<=52; i++) {
      const x = -w + WIDTH*i/52;
      line([x,0,-2.15],[x,HEIGHT,-1.47]);
      line([x,HEIGHT,0],[x,HEIGHT,-1.47]);
    }
    for (let j=0;j<=18;j++) {
      const y=HEIGHT*j/18, z=zAt(y);
      line([-w,y,z],[w,y,z]);
      for (const side of [-1,1]) line([side*w,y,0],[side*w,y,z]);
    }
    for(let i=0;i<=14;i++){
      const z=-1.47*i/14; line([-w,HEIGHT,z],[w,HEIGHT,z]);
      for(const side of [-1,1]) line([side*w,0,-2.15*i/14],[side*w,HEIGHT,z]);
    }
    const g=new BufferGeometry(); g.setAttribute("position",new Float32BufferAttribute(vertices,3)); return g;
  },[]);
  useEffect(()=>()=>geo.dispose(),[geo]);
  const rest=useMemo(()=>Float32Array.from(geo.attributes.position.array),[geo]);
  useFrame(()=>{
    const s=state.current, pos=geo.attributes.position;
    if(s.outcome==="GOAL"&&s.time>.065){
      const t=s.time-.065;
      for(let i=0;i<pos.count;i++){
        const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2];
        const weight=Math.exp(-((x-s.impact.x)**2+(y-s.impact.y)**2)*1.15)*Math.min(1,Math.abs(z)/1.5);
        const ripple=Math.sin(t*16-Math.hypot(x-s.impact.x,y-s.impact.y)*2.2)*Math.exp(-t*4)*.45;
        pos.setXYZ(i,x,y,z-weight*ripple);
      }pos.needsUpdate=true;
    }else if(s.phase==="ready"){
      (pos.array as Float32Array).set(rest);pos.needsUpdate=true;
    }
  });
  return <group>
    <group>
      <lineSegments geometry={geo}><lineBasicMaterial color="#eef5ef" transparent opacity={.55}/></lineSegments>
    </group>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*WIDTH/2,HEIGHT/2,0]} castShadow>
        <cylinderGeometry args={[.055,.055,HEIGHT,24]}/><meshStandardMaterial color="#fffdf4" roughness={.32} metalness={.12}/>
      </mesh>
      <mesh position={[side*WIDTH/2,HEIGHT/2,-2]} rotation={[-.27,0,0]}>
        <cylinderGeometry args={[.027,.027,2.45,10]}/><meshStandardMaterial color="#a7b6bf" metalness={.4}/>
      </mesh>
    </group>)}
    <mesh position={[0,HEIGHT,0]} rotation={[0,0,Math.PI/2]} castShadow>
      <cylinderGeometry args={[.055,.055,WIDTH+.11,24]}/><meshStandardMaterial color="#fffdf4" roughness={.28} metalness={.12}/>
    </mesh>
  </group>;
}

function Board({ text, position, width=12 }: { text: string; position: [number,number,number]; width?:number }) {
  const map=useMemo(()=>texture((ctx,w,h)=>{
    ctx.fillStyle="#101a38";ctx.fillRect(0,0,w,h);
    const gradient=ctx.createLinearGradient(0,0,w,h);gradient.addColorStop(0,"#1c2a55");gradient.addColorStop(.5,"#080f21");gradient.addColorStop(1,"#293963");ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.fillStyle="#bca46a";ctx.fillRect(0,0,w,5);ctx.fillRect(0,h-5,w,5);
    ctx.fillStyle="#d3d7de";ctx.font="bold 40px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,w/2,h/2,w-50);
    for(let y=0;y<h;y+=3){ctx.fillStyle="rgba(0,0,0,.10)";ctx.fillRect(0,y,w,1);}
  },1024,128),[text]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={position}><planeGeometry args={[width,1.05]}/><meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={.34} roughness={.8}/></mesh>;
}

function CrowdBackdrop() {
  const map=useTexture("/matchday/night-arena.webp");
  map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return <group>
    <mesh position={[0,10.8,-17.5]}>
      <planeGeometry args={[80,21.6]}/><meshBasicMaterial map={map} toneMapped={false}/>
    </mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*38,10.8,24]} rotation={[0,-side*Math.PI/2,0]}>
      <planeGeometry args={[86,21.6]}/><meshBasicMaterial map={map} toneMapped={false}/>
    </mesh>)}
  </group>;
}

function Arena() {
  return <group>
    <mesh position={[0,-.65,32]}><boxGeometry args={[114,1,132]}/><meshStandardMaterial color="#313941" roughness={.93}/></mesh>
    <mesh position={[0,16,-28]}><boxGeometry args={[88,32,2]}/><meshStandardMaterial color="#202d43" roughness={.9}/></mesh>
    <CrowdBackdrop/>
    {[-30,-18,-6,6,18,30].map((x,i)=><Board key={x} position={[x,.64,-7.2]} text={i%2 ? "KATHE  ·  ENGINEERING" : "ROAD TO THE TOP  /  NO. 7"}/>)}
    {[-1,1].map(side=><mesh key={side} position={[side*35.8,.6,29]}><boxGeometry args={[.24,1.2,85]}/><meshStandardMaterial color="#192b4b" roughness={.6}/></mesh>)}
    <mesh position={[0,.52,-7.65]}><boxGeometry args={[74,1.04,.55]}/><meshStandardMaterial color="#273f59" roughness={.7}/></mesh>
  </group>;
}

type Frame={p:number[];q:number[]};
function Actors({state}:{state:MutableRefObject<MatchState>}) {
  const {scene}=useGLTF("/matchday/footballer.glb");
  const shirtMark=useMemo(()=>texture((ctx,w,h)=>{
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#182d51";ctx.font="bold 31px Arial";ctx.textAlign="center";
    ctx.fillText("RONALDO",w/2,48,w-18);ctx.font="bold 164px Arial";ctx.fillText("7",w/2,207);
  },256,256),[]);
  useEffect(()=>()=>shirtMark.dispose(),[shirtMark]);
  const actors=useMemo(()=>{
    const make=(keeper:boolean)=>{
      const model=clone(scene); const bones:Record<string,Bone>={};
      model.traverse(object=>{
        if(object instanceof Bone)bones[object.name]=object;
        if(object instanceof Mesh){
          object.castShadow=true;object.receiveShadow=true;object.frustumCulled=false;
          if(object.material instanceof MeshStandardMaterial){
            const mat=object.material.clone();mat.roughness=.82;mat.metalness=0;
            mat.onBeforeCompile=shader=>{
              if(!keeper){
                shader.uniforms.shirtMark={value:shirtMark};
                shader.vertexShader=shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 bindP; varying vec3 bindN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nbindP=position; bindN=normal;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D shirtMark; varying vec3 bindP; varying vec3 bindN;");
              }
              shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
              float kitRed=smoothstep(0.19,0.36,diffuseColor.r-max(diffuseColor.g,diffuseColor.b))*(1.0-smoothstep(0.28,0.50,diffuseColor.g/max(0.001,diffuseColor.r)));
              vec3 kit=vec3(${keeper?"0.055,0.42,0.34":"0.88,0.86,0.80"})*(0.55+0.45*clamp(diffuseColor.r,0.0,1.0));
              diffuseColor.rgb=mix(diffuseColor.rgb,kit,kitRed);
              ${keeper?"":`vec2 labelUV=vec2(-bindP.x/.34+.5,(bindP.y-1.15)/.35);
              if(all(greaterThanEqual(labelUV,vec2(0.0)))&&all(lessThanEqual(labelUV,vec2(1.0)))){
                float marking=texture2D(shirtMark,labelUV).a*smoothstep(.2,.65,-bindN.z)*kitRed;
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.025,.055,.13),marking);
              }`}`);
            };
            mat.customProgramCacheKey=()=>keeper?"keeper-kit-teal":"striker-kit-ivory";
            object.material=mat;
          }
        }
      });
      return {model,bones};
    };
    return {striker:make(false),keeper:make(true)};
  },[scene,shirtMark]);
  const scratch=useMemo(()=>({a:new Quaternion(),b:new Quaternion(),p:new Vector3()}),[]);
  function sample(actor:typeof actors.striker,names:string[],frames:Frame[],time:number,fps:number,height=0,reach=1,offset?:number[]){
    const f=clamp(time*fps,0,frames.length-1),i=Math.floor(f),j=Math.min(i+1,frames.length-1),u=f-i;
    const a=frames[i],b=frames[j];const p=actor.bones.pelvis.position;
    p.fromArray(a.p).lerp(scratch.p.fromArray(b.p),u);p.x*=reach;p.y+=height;if(offset){p.x+=offset[0];p.z+=offset[2];}
    names.forEach((name,index)=>{
      const joint=actor.bones[name];if(joint)joint.quaternion.copy(scratch.a.fromArray(a.q,index*4).normalize()).slerp(scratch.b.fromArray(b.q,index*4).normalize(),u);
    });
  }
  useFrame(()=>{
    const s=state.current;
    const kick=soccer.kicks[s.kickIndex];
    sample(actors.striker,soccer.names,kick.frames,s.phase==="ready"?0:s.kickTime,kick.fps);
    // Blend the end of the recorded strike into a separate recorded celebration.
    if(s.outcome==="GOAL"&&s.phase==="result"&&s.kickTime>kick.duration){
      const t=s.kickTime-kick.duration,clip=soccer.celebration;
      const previous=kick.frames[kick.frames.length-1],blend=clamp(t/.26,0,1);
      sample(actors.striker,soccer.names,clip.frames,t,clip.fps,0,1,previous.p);
      const p=actors.striker.bones.pelvis.position;
      p.lerp(scratch.p.fromArray(previous.p),1-blend);
      soccer.names.forEach((n,i)=>actors.striker.bones[n].quaternion.slerp(scratch.a.fromArray(previous.q,i*4).normalize(),1-blend));
    }
    const t=s.phase==="ready"||s.phase==="runup"?0:Math.max(0,s.kickTime-kick.contact-s.reaction);
    if(s.saveType==="stretch"){
      const frames=goalkeeper.motions[String(s.side) as keyof typeof goalkeeper.motions];
      const elevation=Math.sin(Math.PI*clamp(t/.74,0,1))*s.keeperHeight;
      sample(actors.keeper,goalkeeper.names,frames,t,goalkeeper.fps,elevation,s.reach);
    }else{
      const save=soccer.saves[s.phase==="ready"?"right":s.saveType];
      sample(actors.keeper,soccer.names,save.frames,t,save.fps,0,s.reach);
    }
    actors.keeper.model.updateWorldMatrix(true,true);
    s.gloves[0].set(0,.085,0).applyMatrix4(actors.keeper.bones.handL.matrixWorld);
    s.gloves[1].set(0,.085,0).applyMatrix4(actors.keeper.bones.handR.matrixWorld);
    s.chest.set(0,.16,0).applyMatrix4(actors.keeper.bones.spine.matrixWorld);
  },-2);
  useEffect(()=>{
    // Padded keeper gloves are attached to both animated hands, not to an independently moving hitbox.
    const gloves:Mesh[]=[];
    for(const hand of ["handL","handR"]){
      const palm=new Mesh(new SphereGeometry(1,20,16),new MeshStandardMaterial({color:"#e9e8d7",roughness:.73}));
      palm.position.y=.067;palm.scale.set(.073,.12,.047);palm.castShadow=true;actors.keeper.bones[hand].add(palm);gloves.push(palm);
    }
    return ()=>{gloves.forEach(g=>{g.removeFromParent();g.geometry.dispose();(g.material as MeshStandardMaterial).dispose();});};
  },[actors]);
  return <><group position={[0,0,DISTANCE]} rotation={[0,Math.PI,0]}><primitive object={actors.striker.model}/></group><group position={[0,0,.38]}><primitive object={actors.keeper.model}/></group></>;
}

function BallMesh({ state }: { state: MutableRefObject<MatchState> }) {
  const ref=useRef<Group>(null);
  const map=useMemo(()=>texture((ctx,w,h)=>{
    ctx.fillStyle="#f6f4e6";ctx.fillRect(0,0,w,h);
    for(let row=0;row<4;row++)for(let col=0;col<8;col++){
      const x=(col+(row%2)*.5)*w/8, y=(row+.5)*h/4, r=36;
      ctx.beginPath();
      for(let j=0;j<6;j++){const a=Math.PI/3*j;const vx=x+Math.cos(a)*r,vy=y+Math.sin(a)*r;if(j===0)ctx.moveTo(vx,vy);else ctx.lineTo(vx,vy);}ctx.closePath();ctx.strokeStyle="#c4c6b9";ctx.lineWidth=2;ctx.stroke();
      if((row+col)%3===0){ctx.fillStyle="#14263e";ctx.fill();ctx.strokeStyle="#c7a35d";ctx.lineWidth=3;ctx.stroke();}
    }
  },512,256),[]);
  useEffect(()=>()=>map.dispose(),[map]);
  useFrame((_,dt)=>{if(!ref.current)return;ref.current.position.copy(state.current.ball);if(state.current.phase==="flight"||state.current.phase==="result"){ref.current.rotation.x-=dt*20;ref.current.rotation.y+=dt*9;}});
  return <group ref={ref}><mesh castShadow><sphereGeometry args={[RADIUS,36,24]}/><meshStandardMaterial map={map} roughness={.36}/></mesh></group>;
}

function MatchDirector({state,shot,onResult}:{state:MutableRefObject<MatchState>;shot:Shot|null;onResult:(o:Outcome)=>void}){
  const {camera,size}=useThree();
  const reduced=useRef(false);
  const look=useMemo(()=>new Vector3(),[]),cam=useMemo(()=>new Vector3(),[]);
  useEffect(()=>{reduced.current=window.matchMedia("(prefers-reduced-motion: reduce)").matches;},[]);
  useFrame((_,dt)=>{
    const s=state.current;dt=Math.min(dt,.12);if(!reduced.current&&(s.phase==="flight"||s.phase==="result"&&s.time<.55))dt*=.78;
    if(!shot){
      if(s.phase!=="ready"){s.phase="ready";s.time=0;s.kickTime=0;s.shot=null;s.outcome=null;s.ball.set(0,RADIUS,DISTANCE);s.side=0;s.saveType="right";s.kickIndex=(s.kickIndex+1)%soccer.kicks.length;s.dispatched=false;}
    }else if(s.shot?.id!==shot.id){
      s.shot=shot;s.kickIndex=(shot.id-1)%soccer.kicks.length;s.phase="runup";s.time=0;s.kickTime=0;s.outcome=null;s.dispatched=false;s.ball.set(0,RADIUS,DISTANCE);
      // Keeper commits to a read, with a small late-reaction variation.
      const guess=seed(shot.id*13);
      const aimSide=shot.target.x < -.65 ? -1 : shot.target.x > .65 ? 1 : 0;
      s.side=guess<.66?aimSide:guess<.83?-1:1;
      s.reaction=.035+seed(shot.id*17)*.065;
      // Recorded lateral jumps, low saves and central blocks; retain a full-stretch dive for extreme corners.
      s.saveType=s.side===0?"centre":Math.abs(shot.target.x)>2.9?"stretch":shot.target.y<.85?(s.side<0?"lowLeft":"lowRight"):(s.side<0?"left":"right");
      s.keeperHeight=clamp((shot.target.y-1.1)*.35,-.26,.42);
      s.reach=.96+seed(shot.id*41)*.18;
      const err=Math.max(0,shot.power-86)*.026;
      const x=shot.target.x+err*(seed(shot.id*47)>.5?1:-1),y=shot.target.y+err*.8;
      const flight=.48+(100-shot.power)*.0045;
      s.velocity.set(x/flight,(y-RADIUS)/flight+4.905*flight,-DISTANCE/flight);
    }
    const kick=soccer.kicks[s.kickIndex];
    if(s.phase==="runup"){
      s.kickTime+=dt;
      if(s.kickTime>=kick.contact){s.phase="flight";s.time=s.kickTime-kick.contact;}
    }else if(s.phase==="flight"||s.phase==="result"){s.time+=dt;s.kickTime+=dt;}
    if(s.phase==="flight"){
      s.previous.copy(s.ball);const t=s.time;
      s.ball.set(s.velocity.x*t,Math.max(RADIUS,RADIUS+s.velocity.y*t-4.905*t*t),DISTANCE+s.velocity.z*t);
    }
    if(s.phase==="result"&&s.outcome){
      const t=s.time;
      const travel=s.outcome==="GOAL"?Math.min(.12,t):t;
      s.ball.copy(s.impact).addScaledVector(s.rebound,travel);
      s.ball.y=Math.max(RADIUS,s.impact.y+s.rebound.y*travel-4.905*t*t);
      if(s.outcome==="GOAL"){s.ball.z=Math.max(-1.25,s.ball.z);s.ball.x=clamp(s.ball.x,-3.55,3.55);}
      if(t>.20&&!s.dispatched){s.dispatched=true;onResult(s.outcome);}
    }
    const portrait=size.width/size.height<.92;
    const distance=portrait?MathUtils.lerp(5.9,11.6,s.phase==="result"?1:s.phase==="flight"?clamp(s.time/.66,0,1):0):0;
    // Behind-the-player view transitions into a closer goalmouth camera after contact.
    const action=reduced.current?0:s.phase==="flight"?clamp(s.time/.66,0,.82):s.phase==="result"?1:0;
    const run=s.phase==="runup"?clamp(s.kickTime/kick.contact,0,1):0;
    cam.set(MathUtils.lerp(portrait?.5:1.7,portrait?.25:.9,action),MathUtils.lerp(2.55,2.05,action),MathUtils.lerp(17.6-run*.5,8.8,action)+distance);
    look.set(MathUtils.lerp(0,clamp(s.ball.x,-2.5,2.5)*.35,action),MathUtils.lerp(.98,1.20,action),MathUtils.lerp(5.1,0,action));
    if(!reduced.current&&s.outcome==="GOAL"&&s.phase==="result"&&s.kickTime>kick.duration){
      const celebration=clamp((s.kickTime-kick.duration)/.65,0,1);
      const frame=kick.frames[kick.frames.length-1];
      cam.lerp(new Vector3(2.5,2.2,DISTANCE-frame.p[2]+(portrait?7.7:4.7)),celebration);
      look.lerp(new Vector3(-frame.p[0],1.15,DISTANCE-frame.p[2]+.5),celebration);
    }
    camera.position.lerp(cam,reduced.current?1:1-Math.exp(-dt*8));
    camera.lookAt(look);
  },-3);
  const segment=useMemo(()=>new Vector3(),[]),nearest=useMemo(()=>new Vector3(),[]);
  useFrame(()=>{
    const s=state.current;if(s.phase!=="flight")return;
    function finish(outcome:Outcome,p:Vector3){
      s.outcome=outcome;s.phase="result";s.time=0;s.impact.copy(p);s.ball.copy(p);
      s.rebound.set(s.velocity.x*.25,Math.max(.8,s.velocity.y*.22),outcome==="GOAL"?-11:outcome==="WIDE"?-8:5.4);
      if(outcome==="SAVED")s.rebound.x=(p.x-s.chest.x)*2.8;
      if(outcome==="GOAL")s.rebound.y=0;
    }
    // Swept collision against the actual animated gloves/chest, even on a slower device.
    segment.subVectors(s.ball,s.previous);
    if(s.ball.z<1.9&&s.previous.z>-.1){
      const targets=[...s.gloves,s.chest];
      for(let i=0;i<targets.length;i++){
        const p=targets[i];
        const u=clamp(nearest.subVectors(p,s.previous).dot(segment)/Math.max(.00001,segment.lengthSq()),0,1);
        nearest.copy(s.previous).addScaledVector(segment,u);
        if(nearest.distanceTo(p)<RADIUS+(i===2?.31:.18)){finish("SAVED",nearest);return;}
      }
    }
    if(s.ball.z<=0){
      const u=clamp(s.previous.z/Math.max(.0001,s.previous.z-s.ball.z),0,1);nearest.copy(s.previous).lerp(s.ball,u);nearest.z=0;
      const x=nearest.x,y=nearest.y;
      const hit=(Math.abs(Math.abs(x)-WIDTH/2)<RADIUS+.055&&y<HEIGHT+.11)||(Math.abs(y-HEIGHT)<RADIUS+.055&&Math.abs(x)<WIDTH/2+.11);
      finish(hit?"POST":Math.abs(x)<WIDTH/2-RADIUS&&y<HEIGHT-RADIUS?"GOAL":"WIDE",nearest);
    }
  },-1);
  return null;
}

function AimPlane({ target,onAim,disabled }: {target:Target; onAim:(t:Target)=>void; disabled:boolean}) {
  const aim=(e:ThreeEvent<PointerEvent>)=>{if(disabled)return;e.stopPropagation();onAim({x:clamp(e.point.x,-4.05,4.05),y:clamp(e.point.y,.18,2.85)});};
  return <>
    <mesh position={[0,1.5,.06]} onPointerDown={aim}>
      <planeGeometry args={[9,3.7]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
    </mesh>
    {!disabled&&<group position={[target.x,target.y,.13]}>
      <mesh><ringGeometry args={[.14,.18,40]}/><meshBasicMaterial color="#ffe59b" depthTest={false}/></mesh>
      <mesh><circleGeometry args={[.025,16]}/><meshBasicMaterial color="#fff2c9" depthTest={false}/></mesh>
      {[-1,1].map(k=><mesh key={k} position={[k*.20,0,0]}><planeGeometry args={[.09,.017]}/><meshBasicMaterial color="#fff1ab" depthTest={false}/></mesh>)}
      {[-1,1].map(k=><mesh key={k} position={[0,k*.20,0]}><planeGeometry args={[.017,.09]}/><meshBasicMaterial color="#fff1ab" depthTest={false}/></mesh>)}
    </group>}
  </>;
}

export function MatchWorld({shot,target,onAim,onResult,onReady}:{shot:Shot|null;target:Target;onAim:(t:Target)=>void;onResult:(outcome:Outcome)=>void;onReady:()=>void}) {
  const state=useRef<MatchState>({phase:"ready",time:0,kickTime:0,kickIndex:0,shot:null,outcome:null,side:0,saveType:"right",reaction:.05,keeperHeight:0,reach:1,ball:new Vector3(0,RADIUS,DISTANCE),previous:new Vector3(),impact:new Vector3(),velocity:new Vector3(),rebound:new Vector3(),gloves:[new Vector3(),new Vector3()],chest:new Vector3(),dispatched:false});
  useEffect(()=>{onReady();},[onReady]);
  return <>
    <color attach="background" args={["#101a28"]}/>
    <hemisphereLight args={["#c2dbff","#41502f",.95]}/>
    <directionalLight position={[-12,18,12]} color="#fff4de" intensity={3.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-camera-near={.5} shadow-camera-far={55} shadow-bias={-.00012} shadow-normalBias={.018}/>
    <directionalLight position={[12,17,-8]} color="#c0dbff" intensity={1.9}/>
    <Arena/><Turf/><Goal state={state}/><Actors state={state}/>
    <BallMesh state={state}/><AimPlane target={target} onAim={onAim} disabled={shot!==null}/>
    <MatchDirector state={state} shot={shot} onResult={onResult}/>
  </>;
}
