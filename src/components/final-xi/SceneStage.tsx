"use client";
import {Canvas,useThree,useFrame} from "@react-three/fiber";
import {Environment,Lightformer,useProgress} from "@react-three/drei";
import {Component, lazy,Suspense,useEffect,useMemo,useRef,type ReactNode} from "react";
import {Vector3} from "three";
import {useExploreCamera} from "./useExploreCamera";
import {MatchPost,MatchLighting,Pitch,Stadium} from "@/components/game/MatchArena";
import gsap from "gsap";
import type {SceneId} from "./content";
import {trophies,lockers} from "./content";
import {useJourney} from "./store";
const Bus=lazy(()=>import("./scenes/Bus"));
const Entrance=lazy(()=>import("./scenes/Entrance"));
const Museum=lazy(()=>import("./scenes/Museum"));
const LockerRoom=lazy(()=>import("./scenes/LockerRoom"));
const Tunnel=lazy(()=>import("./scenes/Tunnel"));
type V=[number,number,number];
const path:Record<SceneId,{start:V;end:V;look:V}>={
 bus:{start:[.2,1.65,7.3],end:[0,1.65,3.5],look:[0,1.55,-7.7]},
 entrance:{start:[0,1.7,7.1],end:[0,1.84,4.4],look:[0,1.8,-12]},
 museum:{start:[0,2.3,6.4],end:[0,2.4,4.6],look:[0,2.22,-3]},
 locker:{start:[0,1.85,6.4],end:[0,1.98,5.6],look:[0,1.65,-3.2]},
 tunnel:{start:[0,1.7,7.2],end:[0,1.7,3.9],look:[0,1.7,-15.8]},
 pitch:{start:[-14,8,36],end:[-8,4.2,29],look:[0,1.7,0]}
};
function CameraMotion({scene,selected}:{scene:SceneId;selected:string|null}){
 const {camera}=useThree();const guided=useJourney(s=>s.guided);
 const aim=useMemo(()=>new Vector3(),[]),base=useMemo(()=>new Vector3(),[]),lastScene=useRef<SceneId|null>(null);
 const {apply,reset}=useExploreCamera(scene==="pitch"?52:scene==="museum"?57:54);
 useFrame((_,dt)=>{camera.position.copy(base);camera.lookAt(aim);apply(dt);});
 useEffect(()=>{
  const spec=path[scene],reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(lastScene.current!==scene){base.set(...spec.start);aim.set(...spec.look);lastScene.current=scene;}
  reset();
  let to:V=spec.end,look:V=spec.look;
  if(scene==="museum"&&selected){const i=trophies.findIndex(t=>t.id===selected);if(i>=0){const cols=Math.ceil(trophies.length/2),x=(i%cols-(cols-1)/2)*2.03,y=i<cols?1.42:3.20;to=[x+.55,y+.27,-.20];look=[x,y,-3.1];}}
  if(scene==="locker"&&selected){const i=lockers.findIndex(t=>t.id===selected);if(i>=0){const x=(i-(lockers.length-1)/2)*2.65;to=[x+.55,1.7,1.2];look=[x,1.6,-3.25];}}
  if(scene==="entrance"&&selected){const i=["languages","systems","education","opensource"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1.5-Math.floor(i/2)*5.5;to=[side*1.1,1.8,z+1.3];look=[side*4.72,1.85,z];}}
  if(scene==="tunnel"&&selected){const i=["resume","github","linkedin","contact"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1-Math.floor(i/2)*5;to=[side*.35,1.85,z+1.6];look=[side*3.43,1.87,z];}}
  const duration=reduced?0:guided?(selected?0.9:2.6):.65;
  const tl=gsap.timeline();tl.to(base,{x:to[0],y:to[1],z:to[2],duration,ease:"power2.inOut"},0).to(aim,{x:look[0],y:look[1],z:look[2],duration,ease:"power2.inOut"},0);
  return()=>{tl.kill()};
 },[base,aim,scene,selected,guided,reset]);
 return null;
}
class Boundary extends Component<{children:ReactNode;fallback:ReactNode;scene:SceneId},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}};componentDidUpdate(previous:Readonly<{scene:SceneId}>){if(this.state.failed&&previous.scene!==this.props.scene)this.setState({failed:false});}render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function Loading(){const {active,progress}=useProgress();return active?<div className="xi-loading" role="status">Preparing stadium <progress max={100} value={progress}/></div>:null;}
function SceneReady({scene,onReady}:{scene:SceneId;onReady:(scene:SceneId)=>void}){useEffect(()=>{const frame=requestAnimationFrame(()=>onReady(scene));return()=>cancelAnimationFrame(frame);},[scene,onReady]);return null;}
export default function SceneStage({scene,selected,onSelect,onFallback,onReady}:{scene:SceneId;selected:string|null;onSelect:(id:string)=>void;onFallback:()=>void;onReady:(scene:SceneId)=>void}){
 const quality=useJourney(s=>s.quality),discovered=useJourney(s=>s.discovered);
 const fallback=<div className="xi-graphics-fallback"><p>3D graphics are unavailable on this device.</p><button onClick={onFallback}>Open accessible portfolio</button></div>;
 return <div className="xi-stage"><Boundary fallback={fallback} scene={scene}><Canvas shadows dpr={quality==="ultra"?[1,2]:[1,1.25]} gl={{antialias:quality!=="ultra",powerPreference:"high-performance"}} camera={{position:path[scene].start,fov:scene==="museum"?60:56,near:.05,far:180}} fallback={fallback}>
 {scene==="pitch"?<MatchLighting high={quality==="ultra"}/>:<><color attach="background" args={["#0d151b"]}/><ambientLight intensity={.25}/><hemisphereLight args={["#d8e1f0","#3c332b",.55]}/>
 <Environment resolution={quality==="ultra"?128:64} frames={1} environmentIntensity={.85}><Lightformer form="rect" position={[0,5,2]} rotation={[Math.PI/2,0,0]} scale={[9,6]} intensity={3} color="#f8dec2"/><Lightformer form="rect" position={[-5,2,1]} scale={[3,5]} intensity={2} color="#a9c7e4"/><Lightformer form="rect" position={[5,3,-4]} scale={[3,4]} intensity={2} color="#f2c98d"/></Environment>
 <directionalLight position={[2,6,4]} color="#e7d9c1" intensity={1.4} castShadow shadow-mapSize-width={quality==="ultra"?3072:1024} shadow-mapSize-height={quality==="ultra"?3072:1024} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-bias={-.0002} shadow-normalBias={.015}/></>}
 <Suspense fallback={null}>
 {scene==="bus"&&<Bus onOpen={()=>onSelect("identity")}/>}
 {scene==="entrance"&&<Entrance onSelect={onSelect}/>}
 {scene==="museum"&&<Museum selected={selected} discovered={discovered} onSelect={onSelect}/>}
 {scene==="locker"&&<LockerRoom selected={selected} onSelect={onSelect}/>}
 {scene==="tunnel"&&<Tunnel onSelect={onSelect}/>}
 {scene==="pitch"&&<><Pitch high={quality==="ultra"}/><Stadium/></>}
 <CameraMotion scene={scene} selected={selected}/><SceneReady scene={scene} onReady={onReady}/>
 </Suspense><MatchPost high={quality==="ultra"}/></Canvas></Boundary><Loading/></div>;
}
