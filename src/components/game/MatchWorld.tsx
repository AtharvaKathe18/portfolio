"use client";

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  Bone, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial,
  MathUtils, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3,
} from "three";
import { useGLTF, useTexture } from "@react-three/drei";
import { clone } from "three/addons/utils/SkeletonUtils.js";

export type Challenge = "penalty" | "free-kick";
export type Target = { x: number; y: number };
export type Outcome = "GOAL" | "SAVED" | "WIDE" | "BLOCKED" | "POST";
export type Shot = { id: number; target: Target; power: number; curl: number; mode: Challenge };
type Phase = "ready" | "runup" | "flight" | "result";
interface MatchState {
  phase: Phase; time: number; shot: Shot | null; outcome: Outcome | null;
  keeperX: number; dive: number; diveX: number; diveY: number;
  ball: Vector3; impact: Vector3; dispatched: boolean;
}

const WIDTH = 7.32;
const HEIGHT = 2.44;
const RADIUS = 0.11;
const distance = (mode: Challenge) => mode === "penalty" ? 11 : 20;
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
  const grass = useMemo(() => {
    const t = texture((ctx, w, h) => {
      ctx.fillStyle = "#3b7631"; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 65000; i++) {
        const x = seed(i * 3) * w, y = seed(i * 3 + 1) * h;
        ctx.strokeStyle = ["#477c2c", "#608c42", "#2b5525", "#356327", "#81a34d"][i % 5] + "99";
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + seed(i + 921) * 2 - 1, y + 1 + seed(i + 309) * 5); ctx.stroke();
      }
    }, 1024, 1024);
    t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(14, 3);
    return t;
  }, []);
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
      <planeGeometry args={[68, 6.3]} /><meshStandardMaterial map={grass} color={i % 2 ? "#b9dba9" : "#f1f8dd"} roughness={.96} bumpMap={grass} bumpScale={.01}/>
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
  const net = useRef<Group>(null);
  const geo = useMemo(() => {
    const vertices: number[] = [];
    const line = (a: number[], b: number[]) => vertices.push(...a, ...b);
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
  useFrame(()=>{
    if(!net.current) return;
    const s=state.current;
    net.current.scale.z = s.outcome==="GOAL" && s.phase==="result" ? 1+Math.sin(s.time*19)*Math.exp(-s.time*3)*.16 : 1;
  });
  return <group>
    <group ref={net}>
      <lineSegments geometry={geo}><lineBasicMaterial color="#eef5ef" transparent opacity={.78}/></lineSegments>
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
    ctx.fillStyle="#f7f2e5";ctx.font="bold 55px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,w/2,h/2,w-50);
    for(let y=0;y<h;y+=3){ctx.fillStyle="rgba(0,0,0,.10)";ctx.fillRect(0,y,w,1);}
  },1024,128),[text]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={position}><planeGeometry args={[width,1.05]}/><meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={.72} roughness={.8}/></mesh>;
}

function CrowdBackdrop() {
  const map=useTexture("/matchday/stadium-crowd.webp");
  map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return <group>
    <mesh position={[0,18.2,-13.9]} rotation={[-.32,0,0]}>
      <planeGeometry args={[63,35.4]}/><meshBasicMaterial map={map}/>
    </mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*38,17.9,24]} rotation={[-.28,-side*Math.PI/2,0]}>
      <planeGeometry args={[80,35.4]}/><meshBasicMaterial map={map}/>
    </mesh>)}
  </group>;
}

function Arena() {
  return <group>
    <mesh position={[0,-.65,32]}><boxGeometry args={[114,1,132]}/><meshStandardMaterial color="#313941" roughness={.93}/></mesh>
    <mesh position={[0,16,-25]}><boxGeometry args={[88,32,2]}/><meshStandardMaterial color="#202d43" roughness={.9}/></mesh>
    <Suspense fallback={null}><CrowdBackdrop/></Suspense>
    {[-30,-18,-6,6,18,30].map((x,i)=><Board key={x} position={[x,.65,-5.2]} text={i%2 ? "KATHE  ·  ENGINEERING" : "ROAD TO THE TOP  /  NO. 7"}/>)}
    {[-1,1].map(side=><mesh key={side} position={[side*35.8,.6,29]}><boxGeometry args={[.24,1.2,85]}/><meshStandardMaterial color="#192b4b" roughness={.6}/></mesh>)}
    <mesh position={[0,.52,-6.1]}><boxGeometry args={[74,1.04,.55]}/><meshStandardMaterial color="#273f59" roughness={.7}/></mesh>
  </group>;
}

function KitLabel({ name, number }: { name:string; number:string }) {
  const map=useMemo(()=>texture((ctx,w,h)=>{
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#172647";ctx.font="bold 30px Arial";ctx.textAlign="center";ctx.fillText(name,w/2,42,w-14);
    ctx.font="bold 155px Arial";ctx.fillText(number,w/2,194);ctx.fillStyle="#b39455";ctx.fillRect(w*.24,206,w*.52,4);
  },256,232),[name,number]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={[0,.36,.166]}><planeGeometry args={[.32,.29]}/><meshBasicMaterial map={map} transparent depthWrite={false}/></mesh>;
}

type ActorKind="striker"|"keeper"|"wall";

function Athlete({ kind, state, mode, index=0 }: { kind:ActorKind; state:MutableRefObject<MatchState>; mode:Challenge; index?:number }) {
  const root=useRef<Group>(null), torso=useRef<Group>(null), left=useRef<Group>(null),right=useRef<Group>(null), shinL=useRef<Group>(null),shinR=useRef<Group>(null),armL=useRef<Group>(null),armR=useRef<Group>(null);
  const isKeeper=kind==="keeper", isStriker=kind==="striker";
  const jersey=isStriker?"#f4f2e9":isKeeper?"#eab637":"#304875";
  const shorts=isStriker?"#f4f2e9":isKeeper?"#202c42":"#25324d";
  const skin=isStriker?"#b7845e":"#b98768";
  const trim=isStriker?"#b8995b":"#d5dbea";
  const d=distance(mode);
  useFrame((frame)=>{
    const s=state.current, t=s.time;
    if(!root.current||!torso.current||!left.current||!right.current||!shinL.current||!shinR.current||!armL.current||!armR.current)return;
    const r=root.current; const idle=Math.sin(frame.clock.elapsedTime*2.9)*.025;
    r.rotation.set(0,isStriker?0:Math.PI,0);
    torso.current.rotation.set(0,0,0);left.current.rotation.x=right.current.rotation.x=0;shinL.current.rotation.x=shinR.current.rotation.x=.12;
    armL.current.rotation.set(-.12,0,-.20);armR.current.rotation.set(-.12,0,.20);
    if(isStriker){
      r.position.set(-1.48,0,d+2.45);torso.current.rotation.x=.07+idle;
      if(s.phase==="runup"){
        const p=clamp(t/.82,0,1);r.position.set(-1.48+1.30*p,0,d+2.45-2.33*p);
        const gait=Math.sin(p*3.5*Math.PI);left.current.rotation.x=gait*.73;right.current.rotation.x=-gait*.73;shinL.current.rotation.x=Math.max(0,-gait)*.78;shinR.current.rotation.x=Math.max(0,gait)*.78;
        armL.current.rotation.x=-gait*.53;armR.current.rotation.x=gait*.53;torso.current.rotation.x=.19;
      }else if(s.phase==="flight"||s.phase==="result"){
        const kick=s.phase==="flight"?clamp(t/.38,0,1):1;
        r.position.set(-.15,0,d+.12-.33*kick);right.current.rotation.x=-1.12*Math.sin(Math.PI*(.22+.78*kick));shinR.current.rotation.x=.38*(1-kick);left.current.rotation.x=.18;torso.current.rotation.x=.18;
        armL.current.rotation.z=-.75;armR.current.rotation.z=.68;
        if(s.phase==="result"&&s.outcome==="GOAL"){
          armL.current.rotation.z=-1.4;armR.current.rotation.z=1.4;r.position.y=Math.max(0,Math.sin(t*6)*.08);
        }
      }
    }else if(isKeeper){
      r.position.set(s.keeperX,0,.32);left.current.rotation.z=.19;right.current.rotation.z=-.19;
      torso.current.rotation.x=-.2;armL.current.rotation.z=-.68;armR.current.rotation.z=.68;
      if(s.phase==="flight"||s.phase==="result"){
        const p=s.dive; r.position.x=s.keeperX+s.diveX*p;r.position.y=s.diveY*p*.48;r.rotation.z=-s.diveX*p*.41;armL.current.rotation.z=-1.15;armR.current.rotation.z=1.15;
      }
    }else{
      r.position.set(-.84+index*.58,0,d-9.15);torso.current.rotation.x=-.035;
      if(s.phase==="flight"&&s.shot?.mode==="free-kick")r.position.y=Math.max(0,Math.sin(Math.min(1,t/.55)*Math.PI)*.25);
    }
  });
  const leg=(side:-1|1, thigh:React.RefObject<Group|null>, shin:React.RefObject<Group|null>)=><group ref={thigh} position={[side*.108,.88,0]}>
    <mesh position={[0,-.125,0]} castShadow><cylinderGeometry args={[.105,.083,.26,16]}/><meshStandardMaterial color={shorts} roughness={.85}/></mesh>
    <mesh position={[0,-.31,0]}><cylinderGeometry args={[.078,.069,.18,16]}/><meshStandardMaterial color={skin} roughness={.66}/></mesh>
    <group ref={shin} position={[0,-.40,0]}>
      <mesh position={[0,-.205,0]} castShadow><cylinderGeometry args={[.071,.047,.39,16]}/><meshStandardMaterial color={jersey} roughness={.83}/></mesh>
      <mesh position={[0,-.05,0]}><cylinderGeometry args={[.073,.073,.035,16]}/><meshStandardMaterial color={trim}/></mesh>
      <mesh position={[0,-.40,-.055]} scale={[.067,.055,.135]} castShadow><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={isStriker?"#f3cf67":"#152331"} roughness={.42}/></mesh>
      <mesh position={[0,-.441,-.055]}><boxGeometry args={[.112,.026,.218]}/><meshStandardMaterial color="#161a20" roughness={.87}/></mesh>
    </group>
  </group>;
  const arm=(side:-1|1,ref:React.RefObject<Group|null>)=><group ref={ref} position={[side*.213,.46,0]}>
    <mesh position={[0,-.09,0]}><cylinderGeometry args={[.077,.066,.19,16]}/><meshStandardMaterial color={jersey} roughness={.84}/></mesh>
    <mesh position={[0,-.27,-.015]} castShadow><cylinderGeometry args={[.051,.043,.24,14]}/><meshStandardMaterial color={skin} roughness={.67}/></mesh>
    <mesh position={[0,-.42,-.02]} scale={[.059,.087,.045]}><sphereGeometry args={[1,12,12]}/><meshStandardMaterial color={isKeeper?"#e8ecdf":skin} roughness={.7}/></mesh>
  </group>;
  return <group ref={root}>
    {leg(-1,left,shinL)}{leg(1,right,shinR)}
    <mesh position={[0,.93,0]} scale={[.226,.17,.143]} castShadow><sphereGeometry args={[1,22,16]}/><meshStandardMaterial color={shorts} roughness={.85}/></mesh>
    <group ref={torso} position={[0,.99,0]}>
      <mesh position={[0,.27,0]} scale={[.22,.285,.14]} castShadow><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color={jersey} roughness={.88}/></mesh>
      <mesh position={[0,.11,0]} scale={[.19,.155,.135]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={jersey} roughness={.87}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.174,.475,0]} rotation={[0,0,side*.45]}><boxGeometry args={[.035,.105,.19]}/><meshStandardMaterial color={trim}/></mesh>)}
      {isStriker&&<KitLabel name="RONALDO" number="7"/>}
      {arm(-1,armL)}{arm(1,armR)}
      <mesh position={[0,.565,0]}><cylinderGeometry args={[.05,.064,.13,16]}/><meshStandardMaterial color={skin}/></mesh>
      <mesh position={[0,.717,-.006]} scale={[.093,.126,.098]} castShadow><sphereGeometry args={[1,28,20]}/><meshStandardMaterial color={skin} roughness={.67}/></mesh>
      <mesh position={[0,.767,.023]} scale={[.098,.087,.102]}><sphereGeometry args={[1,26,16]}/><meshStandardMaterial color="#241b18" roughness={.85}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.093,.712,-.004]} scale={[.016,.031,.021]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={skin}/></mesh>)}
    </group>
  </group>;
}

function TexturedStriker({state,mode}:{state:MutableRefObject<MatchState>;mode:Challenge}) {
  const {scene}=useGLTF("/matchday/footballer.glb");
  const root=useRef<Group>(null);
  const actor=useMemo(()=>{
    const model=clone(scene);
    model.updateMatrixWorld(true);
    const joints:Record<string,{bone:Bone;rest:Quaternion;axis:Vector3}>={};
    model.traverse(object=>{
      if(object instanceof Bone){
        const world=object.getWorldQuaternion(new Quaternion()).invert();
        joints[object.name]={bone:object,rest:object.quaternion.clone(),axis:new Vector3(1,0,0).applyQuaternion(world).normalize()};
      }
      if(object instanceof Mesh){
        object.castShadow=true;object.receiveShadow=true;object.frustumCulled=false;
        if(object.material instanceof MeshStandardMaterial){
          const mat=object.material.clone();mat.roughness=.84;mat.metalness=0;
          // Change the source asset's red football kit to the original ivory club palette.
          mat.onBeforeCompile=shader=>{
            shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
            float kitRed=smoothstep(0.19,0.36,diffuseColor.r-max(diffuseColor.g,diffuseColor.b))*(1.0-smoothstep(0.28,0.50,diffuseColor.g/max(0.001,diffuseColor.r)));
            vec3 ivory=vec3(0.88,0.86,0.80)*(0.55+0.45*clamp(diffuseColor.r,0.0,1.0));
            diffuseColor.rgb=mix(diffuseColor.rgb,ivory,kitRed);`);
          };
          mat.customProgramCacheKey=()=>"atharva-ivory-kit-v1";
          object.material=mat;
        }
      }
    });
    return {model,joints};
  },[scene]);
  const turn=useMemo(()=>new Quaternion(),[]);
  useFrame((frame)=>{
    if(!root.current)return;
    const s=state.current,t=s.time,d=distance(mode);
    const r=root.current;
    // Local FK rotations against the source model's textured running-pose bind skeleton.
    const pose:Record<string,number>={thighR:.72,shinR:-.42,footR:-.13,thighL:-.72,shinL:-.27,footL:.20,upperR:-.66,foreR:.65,upperL:.70,foreL:.80};
    r.position.set(-1.48,0,d+2.45);r.rotation.set(0,Math.PI,0);
    if(s.phase==="runup"){
      const p=clamp(t/.82,0,1),gait=Math.sin(p*Math.PI*3.1);
      r.position.set(-1.48+1.30*p,Math.abs(gait)*.06,d+2.45-2.29*p);
      pose.thighR-=gait*.71;pose.thighL+=gait*.71;pose.shinR+=Math.max(0,-gait)*.65;pose.shinL+=Math.max(0,gait)*.65;
      pose.upperR+=gait*.43;pose.upperL-=gait*.43;pose.foreL+=Math.abs(gait)*.32;
    }else if(s.phase==="flight"||s.phase==="result"){
      const kick=s.phase==="flight"?clamp(t/.46,0,1):1;
      r.position.set(-.18,0,d+.16-.36*kick);
      pose.thighR-=Math.sin(Math.PI*clamp(kick+.14,0,1))*1.02;pose.shinR-=Math.sin(kick*Math.PI)*.28;
      pose.upperR+=.36*(1-kick);pose.upperL-=.48*(1-kick);
      if(s.phase==="result"&&s.outcome==="GOAL"){pose.upperR=-.65;pose.upperL=-1.15;r.position.y=Math.max(0,Math.sin(t*5)*.10);}
    }else{r.position.y=Math.sin(frame.clock.elapsedTime*2.2)*.008;}
    for(const [name,j] of Object.entries(actor.joints)){turn.setFromAxisAngle(j.axis,pose[name]??0);j.bone.quaternion.copy(j.rest).multiply(turn);}
  });
  return <group ref={root}><primitive object={actor.model}/><group rotation={[0,Math.PI,0]} position={[0,.96,-.036]}><KitLabel name="RONALDO" number="7"/></group></group>;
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
  useFrame((_,dt)=>{if(!ref.current)return;ref.current.position.copy(state.current.ball);if(state.current.phase==="flight"){ref.current.rotation.x-=dt*20;ref.current.rotation.y+=dt*9;}});
  return <group ref={ref}><mesh castShadow><sphereGeometry args={[RADIUS,36,24]}/><meshStandardMaterial map={map} roughness={.36}/></mesh></group>;
}

function MatchDirector({ state, shot, mode, onResult }: { state:MutableRefObject<MatchState>; shot:Shot|null; mode:Challenge; onResult:(outcome:Outcome)=>void }) {
  const { camera,size }=useThree();
  const last=useRef<number|null>(null);
  const target=useRef(new Vector3()), cam=useRef(new Vector3());
  const reduced=useRef(false);
  useEffect(()=>{reduced.current=window.matchMedia("(prefers-reduced-motion: reduce)").matches;},[]);
  useEffect(()=>{
    if(shot && shot.id!==last.current){
      last.current=shot.id;const s=state.current;
      s.phase="runup";s.time=0;s.shot=shot;s.outcome=null;s.dive=0;s.dispatched=false;s.ball.set(0,RADIUS,distance(shot.mode));
      // Keeper commits early to a side, using the same position as the collision check.
      s.diveX=(seed(shot.id*91+4)>.5?1:-1)*(1.95+seed(shot.id*31)*.65);s.diveY=.8;
    }else if(!shot){
      last.current=null;const s=state.current;s.phase="ready";s.time=0;s.outcome=null;s.dive=0;s.ball.set(0,RADIUS,distance(mode));s.shot=null;
    }
  },[shot,mode,state]);
  useFrame((frame,rawDelta)=>{
    const dt=Math.min(rawDelta,.25),s=state.current,d=distance(mode);
    s.time+=dt;
    const q=s.shot;
    if(s.phase==="ready"||s.phase==="runup")s.keeperX=Math.sin(frame.clock.elapsedTime*1.1)*.27;
    if(s.phase==="runup"&&s.time>=.82){s.phase="flight";s.time=0;}
    if(s.phase==="flight"&&q){
      const flight=mode==="penalty"?.72:1.04;
      const v=flight*(1.22-q.power/180), p=clamp(s.time/v,0,1);
      const error=Math.max(0,q.power-88)*.022 + Math.max(0,35-q.power)*.018;
      const xEnd=q.target.x+error*(seed(q.id*47)>.5?1:-1);
      const yEnd=q.target.y+Math.max(0,q.power-88)*.04-Math.max(0,35-q.power)*.023;
      const bend=(mode==="free-kick"?q.curl:0)*2.5;
      const lift=(mode==="free-kick"?1.57:.67)+q.power*.007;
      s.ball.set(xEnd*p+bend*4*p*(1-p),RADIUS+(yEnd-RADIUS)*p+lift*4*p*(1-p),d*(1-p));
      s.dive=clamp((p-.30)/.65,0,1);
      const wallP=9.15/d;
      const previousP=clamp((s.time-dt)/v,0,1);
      const wallX=xEnd*wallP+bend*4*wallP*(1-wallP);
      const wallY=RADIUS+(yEnd-RADIUS)*wallP+lift*4*wallP*(1-wallP);
      if(mode==="free-kick"&&p>=wallP&&previousP<wallP&&wallY<1.98&&Math.abs(wallX-.03)<1.25){
        s.outcome="BLOCKED";
      }
      if(p>=1&&!s.outcome){
        const x=s.ball.x,y=s.ball.y;
        const post=(Math.abs(Math.abs(x)-WIDTH/2)<RADIUS+.05&&y<HEIGHT+.11)||(Math.abs(y-HEIGHT)<RADIUS+.05&&Math.abs(x)<WIDTH/2+.11);
        const inside=Math.abs(x)<WIDTH/2-RADIUS&&y>0&&y<HEIGHT-RADIUS;
        const keeper=s.keeperX+s.diveX*s.dive;
        const saved=inside&&Math.abs(x-keeper)<.90&&y<1.87+s.diveY*.23;
        s.outcome=post?"POST":!inside?"WIDE":saved?"SAVED":"GOAL";
      }
      if(s.outcome){s.phase="result";s.time=0;s.impact.copy(s.ball);}
    }
    if(s.phase==="result"&&s.outcome){
      if(s.outcome==="GOAL"){s.ball.z=-Math.min(2, s.time*7);s.ball.y=Math.max(RADIUS,s.impact.y-s.time*s.time*4.8);}
      else if(s.outcome==="SAVED"||s.outcome==="POST"||s.outcome==="BLOCKED"){s.ball.z=s.impact.z+Math.min(5,s.time*4.8);s.ball.y=Math.max(RADIUS,s.impact.y-s.time*s.time*5);}
      else {s.ball.z=-Math.min(4,s.time*8);s.ball.y=Math.max(RADIUS,s.impact.y-s.time*s.time*4);}
      if(s.time>.66&&!s.dispatched){s.dispatched=true;onResult(s.outcome);}
    }
    const mobile=size.width/size.height<1;
    const aimCam=mode==="penalty" ? [1.18,3.05,d+9.6] : [1.28,3.25,d+9.8];
    const offset=mobile?6:0;
    const action=s.phase==="flight"&&!reduced.current?clamp(s.time*.5,0,.5):0;
    cam.current.set(mobile?0.35:aimCam[0],aimCam[1]+(mobile?.33:0),aimCam[2]+offset-action*1.25);
    target.current.set(0,.53,d*.48);
    if(s.phase==="result"&&!reduced.current){cam.current.x+=Math.sin(Math.min(1,s.time)*Math.PI)*.35;}
    camera.position.lerp(cam.current,reduced.current?1:1-Math.exp(-dt*7));
    camera.lookAt(target.current);
  });
  return null;
}

function AimPlane({ target,onAim,disabled }: {target:Target; onAim:(t:Target)=>void; disabled:boolean}) {
  const aim=(e:ThreeEvent<PointerEvent>)=>{if(disabled)return;e.stopPropagation();onAim({x:clamp(e.point.x,-4.05,4.05),y:clamp(e.point.y,.18,2.85)});};
  return <>
    <mesh position={[0,1.5,.06]} onPointerDown={aim} onPointerMove={aim}>
      <planeGeometry args={[9,3.7]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
    </mesh>
    {!disabled&&<group position={[target.x,target.y,.13]}>
      <mesh><ringGeometry args={[.125,.145,40]}/><meshBasicMaterial color="#fff1ab" depthTest={false}/></mesh>
      {[-1,1].map(k=><mesh key={k} position={[k*.20,0,0]}><planeGeometry args={[.09,.017]}/><meshBasicMaterial color="#fff1ab" depthTest={false}/></mesh>)}
      {[-1,1].map(k=><mesh key={k} position={[0,k*.20,0]}><planeGeometry args={[.017,.09]}/><meshBasicMaterial color="#fff1ab" depthTest={false}/></mesh>)}
    </group>}
  </>;
}

export function MatchWorld({ mode, shot, target, onAim, onResult }: {mode:Challenge;shot:Shot|null;target:Target;onAim:(t:Target)=>void;onResult:(outcome:Outcome)=>void}) {
  const state=useRef<MatchState>({phase:"ready",time:0,shot:null,outcome:null,keeperX:0,dive:0,diveX:0,diveY:0,ball:new Vector3(0,RADIUS,distance(mode)),impact:new Vector3(),dispatched:false});
  return <>
    <color attach="background" args={["#17233a"]}/><fog attach="fog" args={["#24314a",65,145]}/>
    <hemisphereLight args={["#dbe9ff","#435232",1.6]}/>
    <directionalLight position={[-19,28,16]} color="#f8f2e4" intensity={3.25} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-bias={-.00015} shadow-normalBias={.025}/>
    <directionalLight position={[13,17,-15]} color="#d1e4ff" intensity={2.2}/>
    <Arena/><Turf/><Goal state={state}/><Suspense fallback={<Athlete kind="striker" state={state} mode={mode}/>}><TexturedStriker state={state} mode={mode}/></Suspense><Athlete kind="keeper" state={state} mode={mode}/>
    {mode==="free-kick"&&[0,1,2,3].map(i=><Athlete key={i} kind="wall" state={state} mode={mode} index={i}/>)}
    <BallMesh state={state}/><AimPlane target={target} onAim={onAim} disabled={shot!==null}/>
    <MatchDirector state={state} shot={shot} mode={mode} onResult={onResult}/>
  </>;
}
