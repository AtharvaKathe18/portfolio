"use client";
import {playStadiumCue,matchImpact} from "@/components/final-xi/stadium-audio";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import {useExploreCamera} from "@/components/final-xi/useExploreCamera";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  Bone, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial,
  MathUtils, Quaternion, SRGBColorSpace, Vector3, IcosahedronGeometry, Color, RepeatWrapping, Euler,
} from "three";
import { useGLTF } from "@react-three/drei";
import { Pitch, Stadium, MatchLighting, MatchPost } from "./MatchArena";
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
      <lineSegments geometry={geo}><lineBasicMaterial color="#dfe3dc" transparent opacity={.65}/></lineSegments>
    </group>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*WIDTH/2,HEIGHT/2,0]} castShadow>
        <cylinderGeometry args={[.055,.055,HEIGHT,24]}/><meshStandardMaterial color="#fffdf4" roughness={.32} metalness={.12}/>
      </mesh>
      <mesh position={[side*WIDTH/2,HEIGHT/2,-2]} rotation={[-.27,0,0]}>
        <cylinderGeometry args={[.027,.027,2.45,10]}/><meshStandardMaterial color="#a7b6bf" metalness={.4}/>
      </mesh>
      <mesh position={[side*WIDTH/2,.035,-1.05]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.026,.026,2.1,12]}/><meshStandardMaterial color="#d3d8d5" metalness={.28} roughness={.51}/></mesh>
    </group>)}
    <mesh position={[0,.035,-2.1]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.025,.025,WIDTH,16]}/><meshStandardMaterial color="#d3d8d5" roughness={.5}/></mesh>
    <mesh position={[0,HEIGHT,0]} rotation={[0,0,Math.PI/2]} castShadow>
      <cylinderGeometry args={[.055,.055,WIDTH+.11,24]}/><meshStandardMaterial color="#fffdf4" roughness={.28} metalness={.12}/>
    </mesh>
  </group>;
}

type Frame={p:number[];q:number[]};
// The original rig and UVs are retained; subtly refine the facial silhouette
// in bind space so all recorded animations and skin weights remain compatible.
function refineFace(source:BufferGeometry,keeper:boolean){
  const g=source.clone(),p=g.getAttribute("position");
  const smooth=(a:number,b:number,v:number)=>MathUtils.smoothstep(v,a,b);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<1.575||y>1.74||Math.abs(x)>.092)continue;
    const side=smooth(.026,.058,Math.abs(x)),front=smooth(.015,.085,z);
    const jaw=smooth(1.58,1.621,y)*(1-smooth(1.652,1.685,y))*side*front;
    const cheek=smooth(1.661,1.685,y)*(1-smooth(1.700,1.716,y))*side*front;
    const nose=smooth(1.662,1.688,y)*(1-smooth(1.705,1.728,y))*(1-smooth(.014,.027,Math.abs(x)))*smooth(.122,.159,z);
    const strength=keeper?.52:1;
    p.setXYZ(i,x*(1+strength*(jaw*.085+cheek*.032)),y,z+strength*(cheek*.0018+nose*.0015));
  }
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function Actors({state}:{state:MutableRefObject<MatchState>}) {
  const {scene}=useGLTF("/matchday/athlete-opt-v1.glb",false,true);
  const shirtMark=useMemo(()=>texture((ctx,w,h)=>{
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#182d51";ctx.font="bold 31px Arial";ctx.textAlign="center";
    ctx.fillText("KATHE",w/2,48,w-18);ctx.font="bold 164px Arial";ctx.fillText("7",w/2,207);
  },256,256),[]);
  const microSkin=useMemo(()=>{
    const t=texture((ctx,w,h)=>{
      const im=ctx.createImageData(w,h);
      for(let i=0;i<w*h;i++){const n=128+Math.round((seed(i*19+11)-.5)*62);im.data[i*4]=n;im.data[i*4+1]=n;im.data[i*4+2]=n;im.data[i*4+3]=255;}
      ctx.putImageData(im,0,0);
    },256,256);
    t.colorSpace="";t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(9,9);return t;
  },[]);
  useEffect(()=>()=>{shirtMark.dispose();microSkin.dispose();},[shirtMark,microSkin]);
  const actors=useMemo(()=>{
    const make=(keeper:boolean)=>{
      const model=clone(scene); const bones:Record<string,Bone>={};
      model.traverse(object=>{
        if(object instanceof Bone)bones[object.name]=object;
        if(object instanceof Mesh){
          object.castShadow=true;object.receiveShadow=true;object.frustumCulled=false;
          if(object.name.startsWith("KeeperGlove"))object.visible=keeper;
          if(object.material instanceof MeshStandardMaterial){
            const mat=object.material.clone();
            const name=mat.name;
            mat.metalness=0;
            if(name==="Skin"){
              object.geometry=refineFace(object.geometry,keeper);
              // Retain skin albedo texture when supplied instead of tinting it twice.
              mat.roughness=.72;mat.color.set(mat.map?"#ffffff":keeper?"#bb9378":"#d2ad90");
              if(!mat.normalMap&&!mat.bumpMap){mat.bumpMap=microSkin;mat.bumpScale=.00012;}
              mat.onBeforeCompile=shader=>{
                shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 facialPosition;").replace("#include <begin_vertex>","#include <begin_vertex>\nfacialPosition=position;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 facialPosition;").replace("#include <map_fragment>",`#include <map_fragment>
                  float cheek=exp(-pow(abs(abs(facialPosition.x)-.047)/.027,2.0)-pow(abs(facialPosition.y-1.681)/.026,2.0))*smoothstep(.07,.12,facialPosition.z);
                  float jaw=exp(-pow(abs(facialPosition.y-1.616)/.032,2.0))*smoothstep(.065,.12,facialPosition.z);
                  diffuseColor.rgb*=mix(vec3(1.0),vec3(1.055,.91,.86),cheek*.24);
                  diffuseColor.rgb*=mix(vec3(1.0),vec3(.89,.91,.94),jaw*.22);
                `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
                  float tzone=exp(-pow(abs(facialPosition.x)/.032,2.0)-pow(abs(facialPosition.y-1.723)/.057,2.0))*smoothstep(.10,.15,facialPosition.z);
                  roughnessFactor=mix(roughnessFactor,.63,tzone*.22);
                `);
              };
              mat.customProgramCacheKey=()=>"athlete-skin-detail-v1";
            }
            if(name==="Hair"||name==="Eyebrows"){mat.alphaTest=.32;mat.transparent=false;mat.depthWrite=true;mat.color.set(name==="Hair"?"#4a3528":"#5c473b");mat.roughness=.69;}
            if(name==="Eyes"){mat.roughness=.43;if(!mat.map)mat.color.set("#d9d7cc");}
            if(name==="MatchShorts")mat.color.set(keeper?"#123b31":"#eaebe1");
            if(name==="MatchSocks")mat.color.set(keeper?"#145944":"#e3e6e4");
            if(name==="MatchShirt"){
              mat.roughness=Math.max(.78,mat.roughness);
              mat.color.set(keeper?"#208667":"#f1f0e8");
              mat.onBeforeCompile=shader=>{
                shader.uniforms.shirtMark={value:shirtMark};
                shader.vertexShader=shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 bindP; varying vec3 bindN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nbindP=position; bindN=normal;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D shirtMark; varying vec3 bindP; varying vec3 bindN;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
                  float edge=smoothstep(.208,.222,abs(bindP.x))*smoothstep(1.18,1.34,bindP.y);
                  float seam=(1.0-smoothstep(.006,.014,abs(abs(bindP.x)-.16)))*smoothstep(1.12,1.23,bindP.y);
                  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${keeper?".035,.13,.12":".12,.20,.34"}),edge*.65+seam*.45);
                  ${keeper?"":`vec2 labelUV=vec2(-bindP.x/.30+.5,(bindP.y-1.16)/.39);
                  if(all(greaterThanEqual(labelUV,vec2(0.0)))&&all(lessThanEqual(labelUV,vec2(1.0)))){
                    float marking=texture2D(shirtMark,labelUV).a*smoothstep(.25,.65,-bindN.z);
                    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.025,.055,.13),marking);
                  }`}`);
              };
              mat.customProgramCacheKey=()=>keeper?"athlete-keeper-kit":"athlete-striker-kit";
            }
            object.material=mat;
          }
        }
      });
      return {model,bones};
    };
    return {striker:make(false),keeper:make(true)};
  },[scene,shirtMark,microSkin]);
  useEffect(()=>()=>{for(const {model} of Object.values(actors))model.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial){if(o.material.name==="Skin")o.geometry.dispose();o.material.dispose();}});},[actors]);
  const scratch=useMemo(()=>({a:new Quaternion(),b:new Quaternion(),p:new Vector3(),idle:new Quaternion(),euler:new Euler()}),[]);
  function sample(actor:typeof actors.striker,names:string[],frames:Frame[],time:number,fps:number,height=0,reach=1,offset?:number[]){
    const f=clamp(time*fps,0,frames.length-1),i=Math.floor(f),j=Math.min(i+1,frames.length-1),u=f-i;
    const a=frames[i],b=frames[j];const p=actor.bones.pelvis.position;
    p.fromArray(a.p).lerp(scratch.p.fromArray(b.p),u);p.x*=reach;p.y+=height;if(offset){p.x+=offset[0];p.z+=offset[2];}
    names.forEach((name,index)=>{
      const joint=actor.bones[name];if(joint)joint.quaternion.copy(scratch.a.fromArray(a.q,index*4).normalize()).slerp(scratch.b.fromArray(b.q,index*4).normalize(),u);
    });
  }
  useFrame(({clock})=>{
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
    // Breathing and anticipatory head movement make the pre-kick stance alive.
    if(s.phase==="ready"){
      const time=clock.elapsedTime;
      const breathing=Math.sin(time*2.1)*.012;
      for(const actor of Object.values(actors)){
        actor.bones.spine.quaternion.multiply(scratch.idle.setFromEuler(scratch.euler.set(breathing,0,Math.sin(time*1.35)*.006)));
        actor.bones.head.quaternion.multiply(scratch.idle.setFromEuler(scratch.euler.set(Math.sin(time*1.6)*.009,Math.sin(time*.85)*.018,0)));
      }
      actors.keeper.bones.pelvis.position.x+=Math.sin(time*2.35)*.026;
    }
    actors.keeper.model.updateWorldMatrix(true,true);
    s.gloves[0].set(0,.085,0).applyMatrix4(actors.keeper.bones.handL.matrixWorld);
    s.gloves[1].set(0,.085,0).applyMatrix4(actors.keeper.bones.handR.matrixWorld);
    s.chest.set(0,.16,0).applyMatrix4(actors.keeper.bones.spine.matrixWorld);
  },-2);
  return <><group position={[0,0,DISTANCE]} rotation={[0,Math.PI,0]}><primitive object={actors.striker.model}/></group><group position={[0,0,.38]}><primitive object={actors.keeper.model}/></group></>;
}

function BallMesh({ state }: { state: MutableRefObject<MatchState> }) {
  const ref=useRef<Group>(null);
  // Genuine 32-panel football geometry. Truncate the icosahedron into
  // twelve pentagons and twenty hexagons, then project each inset panel
  // onto the sphere with recessed physical seams.
  const panels=useMemo(()=>{
    const ico=new IcosahedronGeometry(1,0),raw=ico.attributes.position,vertices:Vector3[]=[],faces:number[][]=[];
    const lookup=new Map<string,number>();
    for(let i=0;i<raw.count;i+=3){
      const face:number[]=[];
      for(let j=0;j<3;j++){
        const p=new Vector3().fromBufferAttribute(raw,i+j),key=p.toArray().map(n=>n.toFixed(5)).join("/");
        if(!lookup.has(key)){lookup.set(key,vertices.length);vertices.push(p);}
        face.push(lookup.get(key)!);
      }faces.push(face);
    }ico.dispose();
    const neighbours=vertices.map(()=>new Set<number>());
    faces.forEach(([a,b,c])=>{neighbours[a].add(b).add(c);neighbours[b].add(a).add(c);neighbours[c].add(a).add(b)});
    const edge=(a:number,b:number)=>vertices[a].clone().lerp(vertices[b],1/3);
    const polygons:{p:Vector3[];color:Color}[]=[];
    faces.forEach(([a,b,c],i)=>polygons.push({p:[edge(a,b),edge(b,a),edge(b,c),edge(c,b),edge(c,a),edge(a,c)],color:new Color(i%5===0?"#ceac62":"#eeeae3")}));
    vertices.forEach((v,i)=>{
      const n=v.clone().normalize(),u=new Vector3(0,1,0).cross(n).normalize();if(u.lengthSq()<.01)u.set(1,0,0);
      const w=n.clone().cross(u);const p=[...neighbours[i]].map(j=>edge(i,j));
      p.sort((a,b)=>Math.atan2(a.dot(w),a.dot(u))-Math.atan2(b.dot(w),b.dot(u)));
      polygons.push({p,color:new Color("#162d49")});
    });
    const points:number[]=[],normals:number[]=[],colors:number[]=[];
    for(const poly of polygons){
      const centre=poly.p.reduce((a,b)=>a.add(b),new Vector3()).multiplyScalar(1/poly.p.length);
      const emit=(a:Vector3,b:Vector3,c:Vector3)=>{
        const normal=a.clone().normalize();if(b.clone().sub(a).cross(c.clone().sub(a)).dot(normal)<0)[b,c]=[c,b];
        for(const x of [a,b,c]){const n=x.clone().normalize();points.push(...n.clone().multiplyScalar(RADIUS).toArray());normals.push(...n.toArray());colors.push(poly.color.r,poly.color.g,poly.color.b);}
      };
      for(let k=0;k<poly.p.length;k++){
        const a=centre,b=poly.p[k].clone().lerp(centre,.018),c=poly.p[(k+1)%poly.p.length].clone().lerp(centre,.018);
        const p=(i:number,j:number)=>a.clone().multiplyScalar(1-(i+j)/5).addScaledVector(b,i/5).addScaledVector(c,j/5);
        for(let i=0;i<5;i++)for(let j=0;j<5-i;j++){
          emit(p(i,j),p(i+1,j),p(i,j+1));if(i+j<4)emit(p(i+1,j),p(i+1,j+1),p(i,j+1));
        }
      }
    }
    const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(points,3));g.setAttribute("normal",new Float32BufferAttribute(normals,3));g.setAttribute("color",new Float32BufferAttribute(colors,3));return g;
  },[]);
  useEffect(()=>()=>panels.dispose(),[panels]);
  useFrame((_,dt)=>{if(!ref.current)return;ref.current.position.copy(state.current.ball);if(state.current.phase==="flight"||state.current.phase==="result"){ref.current.rotation.x-=dt*20;ref.current.rotation.y+=dt*9;}});
  return <group ref={ref}><mesh castShadow><sphereGeometry args={[RADIUS*.985,36,24]}/><meshStandardMaterial color="#293441" roughness={.7}/></mesh><mesh geometry={panels} castShadow><meshStandardMaterial vertexColors roughness={.43} metalness={.015}/></mesh></group>;
}

function MatchDirector({state,shot,onResult}:{state:MutableRefObject<MatchState>;shot:Shot|null;onResult:(o:Outcome)=>void}){
  const {camera,size}=useThree();
  const {apply}=useExploreCamera(43,true);
  const reduced=useRef(false);
  const look=useMemo(()=>new Vector3(),[]),cam=useMemo(()=>new Vector3(),[]),cinema=useMemo(()=>new Vector3(),[]),cinemaLook=useMemo(()=>new Vector3(),[]);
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
      if(s.kickTime>=kick.contact){playStadiumCue("kick",.82);s.phase="flight";s.time=s.kickTime-kick.contact;}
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
    cam.set(MathUtils.lerp(portrait?.5:1.9,portrait?.25:.9,action),MathUtils.lerp(2.05,1.85,action),MathUtils.lerp(17.25-run*.42,8.8,action)+distance);
    look.set(MathUtils.lerp(0,clamp(s.ball.x,-2.5,2.5)*.35,action),MathUtils.lerp(1.14,1.25,action),MathUtils.lerp(5.5,0,action));
    if(!reduced.current&&s.outcome==="GOAL"&&s.phase==="result"&&s.kickTime>kick.duration){
      const celebration=clamp((s.kickTime-kick.duration)/.65,0,1);
      const frame=kick.frames[kick.frames.length-1];
      // Mid-distance broadcast replay keeps the pitch and goal in frame without an artificial face close-up.
      const t=clamp((s.kickTime-kick.duration)/1.8,0,1),arc=MathUtils.lerp(1.35,1.02,t);
      const c=soccer.celebration,cf=c.frames[Math.min(c.frames.length-1,Math.floor(Math.max(0,s.kickTime-kick.duration)*c.fps))];
      const px=-(frame.p[0]+cf.p[0]),pz=DISTANCE-frame.p[2]-cf.p[2];
      const radius=portrait?9.5:8.5;
      cinema.set(px+Math.sin(arc)*radius,2.95,pz-Math.cos(arc)*radius);
      cinemaLook.set(px+.05,1.29,pz);
      cam.lerp(cinema,celebration);look.lerp(cinemaLook,celebration);
    }
    camera.position.lerp(cam,reduced.current?1:1-Math.exp(-dt*8));
    camera.lookAt(look);apply(dt);
  },-3);
  const segment=useMemo(()=>new Vector3(),[]),nearest=useMemo(()=>new Vector3(),[]);
  useFrame(()=>{
    const s=state.current;if(s.phase!=="flight")return;
    function finish(outcome:Outcome,p:Vector3){
      matchImpact(outcome);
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
    <mesh position={[0,1.5,.06]} onPointerDown={e=>{if(e.button===0&&!e.altKey)aim(e);}}>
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

export function MatchWorld({shot,target,onAim,onResult,onReady,high=true}:{shot:Shot|null;target:Target;onAim:(t:Target)=>void;onResult:(outcome:Outcome)=>void;onReady:()=>void;high?:boolean}) {
  const state=useRef<MatchState>({phase:"ready",time:0,kickTime:0,kickIndex:0,shot:null,outcome:null,side:0,saveType:"right",reaction:.05,keeperHeight:0,reach:1,ball:new Vector3(0,RADIUS,DISTANCE),previous:new Vector3(),impact:new Vector3(),velocity:new Vector3(),rebound:new Vector3(),gloves:[new Vector3(),new Vector3()],chest:new Vector3(),dispatched:false});
  useEffect(()=>{onReady();},[onReady]);
  return <>
    <MatchLighting high={high}/><Stadium/><Pitch high={high}/><Goal state={state}/><Actors state={state}/>
    <BallMesh state={state}/><AimPlane target={target} onAim={onAim} disabled={shot!==null}/>
    <MatchDirector state={state} shot={shot} onResult={onResult}/><MatchPost high={high}/>
  </>;
}

