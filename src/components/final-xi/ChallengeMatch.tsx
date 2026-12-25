"use client";
import {useExploreCamera} from "./useExploreCamera";
import AdaptiveDpr from "./AdaptiveDpr";
import {Canvas,useFrame} from "@react-three/fiber";
import {Physics,RigidBody,BallCollider,CuboidCollider,type RapierRigidBody} from "@react-three/rapier";
import {useGLTF} from "@react-three/drei";
import {Suspense,useMemo,useRef,useState,useEffect,useCallback,type MutableRefObject} from "react";
import {Bone,Group,Mesh,MeshStandardMaterial,Quaternion,Vector3,MathUtils} from "three";
import {clone} from "three/addons/utils/SkeletonUtils.js";
import {Stadium,Pitch,MatchLighting,MatchPost} from "@/components/game/MatchArena";
import motion from "@/components/game/soccer-pack-motion.json";
import {useJourney} from "./store";
import {canFinish,crossedGoal,shotVelocity,type FlightPosition,type ShotSettings} from "./challenge-physics";
type Mode="freekick"|"breakaway"|"final";
type Command={id:number;type:"shoot"|"reset"|"cross";settings:ShotSettings};
type Result="GOAL"|"SAVED"|"MISSED"|"TACKLED"|"TIMING";
type Runtime={player:FlightPosition;flight:boolean;cross:boolean;age:number;keeperX:number;defenders:FlightPosition[];kickAge:number;previous:FlightPosition;last:number;finished:boolean;moving:boolean;heading:boolean};
function BodyActor({color,role,pose}:{color:string;role:"keeper"|"defender"|"player";pose:MutableRefObject<Runtime>}){
 const {scene}=useGLTF("/matchday/athlete-opt-v1.glb",false,true);const actor=useMemo(()=>{const model=clone(scene),bones:Record<string,Bone>={};model.traverse(o=>{if(o instanceof Bone)bones[o.name]=o;if(o instanceof Mesh){o.castShadow=true;if(o.name.startsWith("KeeperGlove"))o.visible=role==="keeper";if(o.material instanceof MeshStandardMaterial){o.material=o.material.clone();if(o.material.name==="MatchShirt"||o.material.name==="MatchShorts")o.material.color.set(color);}}});return {model,bones};},[scene,color,role]);
 useEffect(()=>()=>actor.model.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial)o.material.dispose();}),[actor]);
 const q=useMemo(()=>new Quaternion(),[]);
 useFrame(({clock})=>{const r=pose.current;const kick=motion.kicks[0];const active=role==="player"&&!r.heading&&r.kickAge>=0&&r.kickAge<kick.duration;const run=role==="player"&&!active&&r.moving;const clip=active||run?kick:motion.saves.right;const i=active?Math.min(clip.frames.length-1,Math.floor(r.kickAge*clip.fps)):run?Math.floor(clock.elapsedTime*clip.fps)%Math.max(1,Math.floor(kick.contact*clip.fps*.83)):0;const frame=clip.frames[i];actor.bones.pelvis.position.fromArray(frame.p);actor.bones.pelvis.position.x=0;actor.bones.pelvis.position.z=0;motion.names.forEach((name,j)=>actor.bones[name]?.quaternion.copy(q.fromArray(frame.q,j*4).normalize()));if(role==="player"&&!active){actor.bones.spine.rotation.z+=Math.sin(clock.elapsedTime*3)*.018;if(r.heading&&r.kickAge>=0&&r.kickAge<.55){const lean=Math.sin(Math.PI*r.kickAge/.55);actor.bones.spine.rotateX(lean*.22);actor.bones.head.rotateX(lean*.16);}}});
 return <primitive object={actor.model}/>;
}
function GoalFrame(){
 return <group>{[-1,1].map(side=><group key={side}><mesh position={[side*3.66,1.22,0]} castShadow><cylinderGeometry args={[.055,.055,2.44,24]}/><meshStandardMaterial color="#f2f0e9" metalness={.12}/></mesh><mesh position={[side*3.66,1.22,-1.25]}><cylinderGeometry args={[.022,.022,2.44,12]}/><meshStandardMaterial color="#e3e2de"/></mesh></group>)}<mesh position={[0,2.44,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.055,.055,7.43,24]}/><meshStandardMaterial color="#f2f0e9"/></mesh>
 {Array.from({length:38},(_,i)=><mesh key={i} position={[-3.66+i*7.32/37,1.22,-1.35]}><cylinderGeometry args={[.007,.007,2.44,5]}/><meshBasicMaterial color="#d9dfdf" transparent opacity={.4}/></mesh>)}
 {Array.from({length:13},(_,i)=><mesh key={i} position={[0,i*2.44/12,-1.35]}><boxGeometry args={[7.32,.012,.012]}/><meshBasicMaterial color="#d9dfdf" transparent opacity={.4}/></mesh>)}
 <RigidBody type="fixed" colliders={false}><CuboidCollider position={[-3.66,1.22,0]} args={[.055,1.22,.055]}/><CuboidCollider position={[3.66,1.22,0]} args={[.055,1.22,.055]}/><CuboidCollider position={[0,2.44,0]} args={[3.66,.055,.055]}/><CuboidCollider position={[0,1.22,-1.43]} args={[3.66,1.22,.03]} restitution={.18}/></RigidBody></group>;
}
function Simulation({mode,command,onResult,keys,attempt,high}:{mode:Mode;command:Command|null;onResult:(r:Result)=>void;keys:MutableRefObject<Set<string>>;attempt:number;high:boolean}){
 const startZ=mode==="freekick"?20+attempt*1.4:mode==="breakaway"?25:10;
 const startX=mode==="freekick"?(attempt%2?-3:2):0;
 const ball=useRef<RapierRigidBody>(null),keeper=useRef<RapierRigidBody>(null),player=useRef<Group>(null),defenders=useRef<(RapierRigidBody|null)[]>([]);
 const initial=useCallback(()=>({x:startX,y:.11,z:startZ}),[startX,startZ]);
 const r=useRef<Runtime>({player:{x:startX,y:0,z:startZ+.55},flight:false,cross:false,age:0,keeperX:0,defenders:[{x:-2,y:0,z:19},{x:2,y:0,z:15},{x:0,y:0,z:11}],kickAge:-1,previous:initial(),last:0,finished:false,moving:false,heading:false});
 const aim=useMemo(()=>new Vector3(),[]);
 const {apply}=useExploreCamera(44,true);
 useFrame(({camera},dt)=>{
  const b=ball.current;if(!b)return;const s=r.current;dt=Math.min(dt,.045);
  const finish=(out:Result)=>{if(s.finished)return;s.finished=true;s.flight=false;s.cross=false;onResult(out);};
  const reset=()=>{s.player={x:startX,y:0,z:startZ+.55};s.flight=false;s.cross=false;s.age=0;s.finished=false;s.moving=false;s.heading=false;s.previous=initial();s.kickAge=-1;b.setTranslation(initial(),true);b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true);};
  if(command&&command.id!==s.last){s.last=command.id;if(command.type==="reset")reset();else if(command.type==="cross"&&mode==="final"){reset();s.cross=true;b.setTranslation({x:-8,y:1.55,z:10},true);b.setLinvel({x:8.6,y:4,z:-.25},true);}else if(command.type==="shoot"&&!s.flight&&!s.finished){const current=b.translation();if(!canFinish(mode,current,s.player,command.settings.technique)){if(mode==="final")finish("TIMING");}else{s.flight=true;s.cross=false;s.moving=false;s.age=0;s.kickAge=0;s.heading=command.settings.technique==="header";s.previous={...current};b.setLinvel(shotVelocity(current,command.settings),true);b.setAngvel({x:-6,y:command.settings.curve*5,z:0},true);}}}
  if(s.kickAge>=0)s.kickAge+=dt;
  if(mode==="breakaway"&&!s.finished&&!s.flight){const k=keys.current,dx=Number(k.has("d")||k.has("arrowright"))-Number(k.has("a")||k.has("arrowleft")),dz=Number(k.has("s")||k.has("arrowdown"))-Number(k.has("w")||k.has("arrowup"));const len=Math.max(1,Math.hypot(dx,dz));s.moving=dx!==0||dz!==0;s.player.x=MathUtils.clamp(s.player.x+dx/len*5.7*dt,-12,12);s.player.z=MathUtils.clamp(s.player.z+dz/len*5.7*dt,6,29);b.setTranslation({x:s.player.x,y:.12,z:s.player.z-.65},true);b.setLinvel({x:0,y:0,z:0},true);
   s.defenders.forEach((d,i)=>{const dist=Math.hypot(d.x-s.player.x,d.z-s.player.z);if(dist<6){d.x+=(s.player.x-d.x)/Math.max(.01,dist)*2.1*dt;d.z+=(s.player.z-d.z)/Math.max(.01,dist)*2.1*dt;}defenders.current[i]?.setNextKinematicTranslation({x:d.x,y:.88,z:d.z});if(dist<.76)finish("TACKLED");});
  }
  if(mode==="final"&&s.cross&&!s.finished){s.age+=dt;const p=b.translation();if(s.age>3||p.x>7)finish("TIMING");}
  if(s.flight&&!s.finished){s.age+=dt;const p=b.translation(),v=b.linvel(),curve=command?.settings.curve??0;b.applyImpulse({x:curve*b.mass()*dt*2.5,y:0,z:0},true);const cross=crossedGoal(s.previous,p);if(cross!==null)finish(cross?"GOAL":"MISSED");else if(s.age>5||Math.abs(p.x)>20||p.z>startZ+3)finish("MISSED");else if(p.z<1.6&&p.z>0&&Math.abs(p.x-s.keeperX)<.72&&p.y<1.98&&v.z>-.8)finish("SAVED");s.previous={...p};}
  const tracking=s.flight?b.translation().x:Math.sin(s.age+performance.now()*.001)*.4;
  s.keeperX=MathUtils.damp(s.keeperX,MathUtils.clamp(tracking,-2.7,2.7),s.flight?1.2+attempt*.3:1.5,dt);
  keeper.current?.setNextKinematicTranslation({x:s.keeperX,y:.88,z:.75});
  if(player.current)player.current.position.set(s.player.x,0,s.player.z);
  const cameraZ=mode==="breakaway"?s.player.z+6:mode==="final"?16:startZ+6;
  aim.set(mode==="breakaway"?s.player.x*.45:0,1.1,Math.max(0,Math.min(7,s.player.z-10)));
  camera.position.lerp(new Vector3(mode==="breakaway"?s.player.x+2.1:2.8,3.2,cameraZ),1-Math.exp(-dt*5));camera.lookAt(aim);apply(dt);
 });
 return <>
 <RigidBody type="fixed" colliders={false}><CuboidCollider position={[0,-.12,20]} args={[38,.12,50]} friction={.8}/></RigidBody>
 <GoalFrame/>
 <RigidBody ref={ball} position={[startX,.11,startZ]} colliders={false} ccd linearDamping={.04} angularDamping={.16}><BallCollider args={[.11]} restitution={.44} friction={.55} density={72}/><mesh castShadow><sphereGeometry args={[.11,32,24]}/><meshStandardMaterial color="#f1eee2" roughness={.43}/></mesh><mesh><icosahedronGeometry args={[.111,0]}/><meshStandardMaterial color="#203044" wireframe roughness={.4}/></mesh></RigidBody>
 <RigidBody ref={keeper} type="kinematicPosition" position={[0,.88,.75]} colliders={false}><CuboidCollider args={[.63,.94,.24]} restitution={.25}/><group position={[0,-.88,0]}><BodyActor color="#20866a" role="keeper" pose={r}/></group></RigidBody>
 <group ref={player} position={[startX,0,startZ+.55]} rotation={[0,Math.PI,0]}><BodyActor color="#eee9dc" role="player" pose={r}/></group>
 {mode==="freekick"&&Array.from({length:4},(_,i)=><RigidBody key={i} type="fixed" position={[-1.05+i*.68,0,startZ-9.15]} colliders={false}><CuboidCollider position={[0,.91,0]} args={[.30,.91,.22]}/><BodyActor color="#613f36" role="defender" pose={r}/></RigidBody>)}
 {mode==="breakaway"&&r.current.defenders.map((p,i)=><RigidBody key={i} ref={body=>{defenders.current[i]=body}} type="kinematicPosition" position={[p.x,.88,p.z]} colliders={false}><CuboidCollider args={[.34,.88,.25]}/><group position={[0,-.88,0]}><BodyActor color="#613f36" role="defender" pose={r}/></group></RigidBody>)}
 <mesh position={[0,.012,13]} rotation={[-Math.PI/2,0,0]} visible={mode==="breakaway"}><planeGeometry args={[23,.08]}/><meshBasicMaterial color="#e9c77c"/></mesh>
 <group position={[command?.settings.aim??2,1.3,.15]}><mesh><ringGeometry args={[.13,.17,32]}/><meshBasicMaterial color="#dfc78e" depthTest={false}/></mesh></group>
 <MatchLighting high={high}/><Stadium/><Pitch high={high}/><MatchPost high={high}/>
 </>;
}
function Ready({onReady}:{onReady?:()=>void}){useEffect(()=>{const id=requestAnimationFrame(()=>onReady?.());return()=>cancelAnimationFrame(id);},[onReady]);return null;}
export default function ChallengeMatch({mode,onComplete,onGraphicsReady}:{mode:Mode;onComplete:()=>void;onGraphicsReady?:()=>void}){
 const high=useJourney(s=>s.quality)==="ultra",keys=useRef(new Set<string>()),serial=useRef(0);
 const [settings,setSettings]=useState<ShotSettings>({aim:2.8,power:mode==="freekick"?36:76,elevation:mode==="freekick"?20:mode==="final"?6:12,curve:0});
 const [command,setCommand]=useState<Command|null>(null),[attempt,setAttempt]=useState(0),[goals,setGoals]=useState(0),[result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false),[cross,setCross]=useState(false);
 const target=mode==="freekick"?2:1;
 const issue=useCallback((type:Command["type"],technique?:"volley"|"header")=>setCommand({type,id:++serial.current,settings:{...settings,technique}}),[settings]);
 const shoot=useCallback((technique?:"volley"|"header")=>{if(result||busy||mode==="final"&&!cross)return;issue("shoot",technique);if(mode!=="breakaway")setBusy(true);},[issue,busy,result,mode,cross]);
 const onResult=useCallback((r:Result)=>{setResult(r);setBusy(false);if(r==="GOAL")setGoals(g=>g+1)},[]);
 useEffect(()=>{if(goals>=target)onComplete();},[goals,target,onComplete]);
 useEffect(()=>{const down=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches("input,button,a"))return;keys.current.add(e.key.toLowerCase());if(e.code==="Space"){e.preventDefault();shoot(mode==="final"?"volley":undefined);}if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();};const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());const clear=()=>keys.current.clear();window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",clear);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",clear)}},[shoot,mode]);
 const next=()=>{issue("reset");setAttempt(a=>a+1);setResult(null);setCross(false);setBusy(false);};
 return <div className="xi-challenge"><Canvas shadows dpr={high?[1,2]:[1,1.25]} camera={{position:[2.8,3.2,26],fov:47}} gl={{antialias:false,powerPreference:"high-performance"}}><Suspense fallback={null}><Physics gravity={[0,-9.81,0]} timeStep={1/60}><Simulation key={attempt} mode={mode} attempt={attempt} command={command} keys={keys} onResult={onResult} high={high}/></Physics><Ready onReady={onGraphicsReady}/></Suspense><AdaptiveDpr high={high}/></Canvas>
 <div className="xi-challenge-status"><strong>{goals}/{target} goals</strong><span>{result??(mode==="breakaway"?"WASD / arrows — dribble past defenders, cross the gold line and shoot":mode==="final"?"Call the cross; header when the ball is high, volley when it is lower":"Aim, choose elevation and curve, then shoot")}</span></div>
 <div className="xi-shot-controls">
 {(["aim","power","elevation","curve"] as const).map(k=><label key={k}>{k}<b>{settings[k]}</b><input type="range" min={k==="aim"?-3.3:k==="curve"?-3:k==="elevation"?5:25} max={k==="aim"?3.3:k==="curve"?3:k==="elevation"?32:100} step={(k==="aim"||k==="curve")?.1:1} value={settings[k]} disabled={busy} onChange={e=>setSettings(s=>({...s,[k]:Number(e.target.value)}))}/></label>)}
 {result?<button onClick={next}>Next attempt</button>:mode==="final"&&!cross?<button onClick={()=>{issue("cross");setCross(true)}}>Call cross</button>:mode==="final"?<><button disabled={busy} onClick={()=>shoot("header")}>Header</button><button disabled={busy} onClick={()=>shoot("volley")}>Volley</button></>:<button disabled={busy} onClick={()=>shoot()}>Shoot</button>}
 </div></div>;
}
