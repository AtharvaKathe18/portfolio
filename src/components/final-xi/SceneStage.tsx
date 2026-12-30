"use client";
import {Canvas,useThree,useFrame} from "@react-three/fiber";
import {Environment,Lightformer,useProgress} from "@react-three/drei";
import {Component, lazy,Suspense,useEffect,useMemo,useRef,useState,useCallback,type ReactNode} from "react";
import {Vector3} from "three";
import {useExploreCamera} from "./useExploreCamera";
import AdaptiveDpr from "./AdaptiveDpr";
import {useGLTF,useTexture} from "@react-three/drei";
import gsap from "gsap";
import type {SceneId} from "./content";
import {trophies,lockers} from "./content";
import {useJourney} from "./store";
import {InteriorMaterials,materialUrls} from "./scenes/architecture";
import {sceneLoaders,preloadScene} from "./sceneLoaders";
const MatchPost=lazy(()=>import("@/components/game/MatchPost").then(m=>({default:m.MatchPost})));
const Bus=lazy(sceneLoaders.bus),Entrance=lazy(sceneLoaders.entrance),Museum=lazy(sceneLoaders.museum),LockerRoom=lazy(sceneLoaders.locker),Tunnel=lazy(sceneLoaders.tunnel),PitchVista=lazy(sceneLoaders.pitch);
const sequence:SceneId[]=["bus","entrance","museum","locker","tunnel","pitch"];
const preloaded=new Set<SceneId>();
// One small shared scan pack is cached across all rooms.
if(typeof window!=="undefined")useTexture.preload(materialUrls);
function preloadNext(scene:SceneId){
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
 if(connection?.saveData||connection?.effectiveType==="2g"||connection?.effectiveType==="slow-2g")return;
 const next=sequence[sequence.indexOf(scene)+1];if(!next||preloaded.has(next))return;
 preloaded.add(next);preloadScene(next);
 if(next==="locker")useGLTF.preload("/matchday/athlete-opt-v1.glb",false,true);
 if(next==="pitch"){if(useJourney.getState().quality==="ultra")useTexture.preload(["/matchday/turf-color.webp","/matchday/turf-normal.webp","/matchday/turf-roughness.webp"]);else for(const url of ["/matchday/turf-color-v1.ktx2","/matchday/turf-normal-v1.ktx2","/matchday/turf-roughness-v1.ktx2","/matchday/basis-v1/basis_transcoder.js","/matchday/basis-v1/basis_transcoder.wasm"])void fetch(url,{cache:"force-cache"}).then(r=>r.arrayBuffer()).catch(()=>undefined);useTexture.preload("/matchday/real-match-photograph.jpg");useGLTF.preload("/matchday/athlete-opt-v1.glb",false,true);}
}
function useScenePrefetch(scene:SceneId,ready:boolean){
 useEffect(()=>{if(!ready)return;const win=window as Window & {requestIdleCallback?:(cb:()=>void,options?:{timeout:number})=>number;cancelIdleCallback?:(id:number)=>void};const id=win.requestIdleCallback?win.requestIdleCallback(()=>preloadNext(scene),{timeout:2200}):window.setTimeout(()=>preloadNext(scene),600);return()=>{if(win.cancelIdleCallback)win.cancelIdleCallback(id);else clearTimeout(id);};},[scene,ready]);
}
type V=[number,number,number];
const path:Record<SceneId,{start:V;end:V;look:V}>={
 bus:{start:[.04,1.65,3.20],end:[0,1.65,-1.75],look:[.08,1.66,-7.45]},
 entrance:{start:[0,1.7,6.4],end:[0,1.84,1.75],look:[0,1.8,-12]},
 museum:{start:[0,2.3,5.6],end:[0,2.4,3.35],look:[0,2.22,-3]},
 locker:{start:[0,1.85,6.1],end:[0,1.98,4.9],look:[0,1.65,-3.2]},
 tunnel:{start:[0,1.7,6.4],end:[0,1.70,-.6],look:[0,1.7,-15.8]},
 pitch:{start:[-12,7,34],end:[-7,4.2,26],look:[0,1.7,0]}
};
const fov=(scene:SceneId)=>scene==="pitch"?46:scene==="museum"?50:scene==="locker"?47:scene==="bus"?43:45;
function CameraMotion({scene,selected,exiting,onExitComplete}:{scene:SceneId;selected:string|null;exiting:boolean;onExitComplete?:()=>void}){
 const {camera}=useThree();const guided=useJourney(s=>s.guided);
 const aim=useMemo(()=>new Vector3(),[]),base=useMemo(()=>new Vector3(),[]),lastScene=useRef<SceneId|null>(null);
 const {apply,reset}=useExploreCamera(scene==="bus"&&exiting?53:fov(scene));
 useFrame((_,dt)=>{camera.position.copy(base);camera.lookAt(aim);apply(dt);});
 useEffect(()=>{
  const spec=path[scene],reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(lastScene.current!==scene){base.set(...spec.start);aim.set(...spec.look);lastScene.current=scene;}
  reset();
  if(scene==="bus"&&exiting){
   const tl=gsap.timeline({onComplete:onExitComplete});
   if(reduced){tl.to(base,{x:2.84,y:1.15,z:-6.885,duration:0});}
   else{
    tl.to(base,{x:0,y:1.65,z:-6.6725,duration:1.5,ease:"power2.inOut"},0)
      .to(aim,{x:1.716,y:1.5,z:-6.885,duration:1.5,ease:"power2.inOut"},0)
      .to(base,{x:2.046,y:1.20,z:-6.834,duration:1.05,ease:"power1.inOut"})
      .to(aim,{x:5.808,y:1.8,z:-6.885,duration:1.05,ease:"power1.inOut"},"<")
      .to(base,{x:3.102,y:1.05,z:-6.834,duration:.55,ease:"power2.out"});
   }
   return()=>{tl.kill()};
  }
  let to:V=spec.end,look:V=spec.look;
  if(scene==="museum"&&selected){const i=trophies.findIndex(t=>t.id===selected);if(i>=0){const cols=Math.ceil(trophies.length/2),x=(i%cols-(cols-1)/2)*2.03,y=i<cols?1.42:3.20;to=[x+.55,y+.27,-.20];look=[x,y,-3.1];}}
  if(scene==="locker"&&selected){const i=lockers.findIndex(t=>t.id===selected);if(i>=0){const x=(i-(lockers.length-1)/2)*2.65;to=[x+.65,1.7,1.35];look=[x+1.25,1.45,-3.25];}}
  if(scene==="entrance"&&selected){const i=["languages","systems","education","opensource"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1.5-Math.floor(i/2)*5.5;to=[side*1.1,1.8,z+1.3];look=[side*4.72,1.85,z];}}
  if(scene==="tunnel"&&selected){const i=["resume","github","linkedin","contact"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1-Math.floor(i/2)*5;to=[side*.35,1.85,z+1.6];look=[side*3.43,1.87,z];}}
  const duration=reduced?0:guided?(selected?0.9:1.65):.45;
  const tl=gsap.timeline();tl.to(base,{x:to[0],y:to[1],z:to[2],duration,ease:"power2.inOut"},0).to(aim,{x:look[0],y:look[1],z:look[2],duration,ease:"power2.inOut"},0);
  return()=>{tl.kill()};
 },[base,aim,scene,selected,guided,reset,exiting,onExitComplete]);
 return null;
}
class Boundary extends Component<{children:ReactNode;fallback:ReactNode;scene:SceneId},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}};componentDidUpdate(previous:Readonly<{scene:SceneId}>){if(this.state.failed&&previous.scene!==this.props.scene)this.setState({failed:false});}render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function Loading(){const {active,progress}=useProgress();return active?<div className="xi-loading" role="status">Preparing stadium <progress max={100} value={progress}/></div>:null;}
function SceneReady({scene,onReady}:{scene:SceneId;onReady:(scene:SceneId)=>void}){
 const {gl,scene:world,camera}=useThree();
 useEffect(()=>{let cancelled=false,frame=0;const done=()=>{if(!cancelled)frame=requestAnimationFrame(()=>{performance.mark("xi-ready:"+scene);onReady(scene);});};
  // Warm programs while the new scene is being rendered; do not block the first visible frame.
  done();const warm=window.setTimeout(()=>{if(!cancelled)void gl.compileAsync(world,camera).catch(()=>undefined);},350);
  return()=>{cancelled=true;clearTimeout(warm);cancelAnimationFrame(frame);};
 },[scene,onReady,gl,world,camera]);
 return null;
}
export default function SceneStage({scene,selected,onSelect,onFallback,onReady,exiting=false,onExit,onExitComplete}:{scene:SceneId;selected:string|null;onSelect:(id:string)=>void;onFallback:()=>void;onReady:(scene:SceneId)=>void;exiting?:boolean;onExit?:()=>void;onExitComplete?:()=>void}){
 const quality=useJourney(s=>s.quality),discovered=useJourney(s=>s.discovered);
 const [readyScene,setReadyScene]=useState<SceneId|null>(null),[postReady,setPostReady]=useState(false);
 useEffect(()=>{if(readyScene===null||quality!=="ultra")return;const timer=window.setTimeout(()=>setPostReady(true),300);return()=>clearTimeout(timer);},[readyScene,quality]);
 const stageReady=useCallback((id:SceneId)=>{setReadyScene(id);onReady(id);},[onReady]);
 useScenePrefetch(scene,readyScene===scene);
 const fallback=<div className="xi-graphics-fallback"><p>3D graphics are unavailable on this device.</p><button onClick={onFallback}>Open accessible portfolio</button></div>;
 return <div className="xi-stage"><Boundary fallback={fallback} scene={scene}><Canvas shadows dpr={quality==="ultra"?[1,2]:[1,1.25]} gl={{antialias:quality!=="ultra",powerPreference:"high-performance"}} camera={{position:path[scene].start,fov:fov(scene),near:.05,far:180}} fallback={fallback}>
 {scene!=="pitch"&&<><color attach="background" args={["#151b20"]}/><ambientLight intensity={.07}/><hemisphereLight args={["#e9ebe9","#77736b",.36]}/>
 <Environment resolution={quality==="ultra"?256:64} frames={1} environmentIntensity={.65}><Lightformer form="rect" position={[0,5,2]} rotation={[Math.PI/2,0,0]} scale={[9,6]} intensity={2.4} color="#f0ede5"/><Lightformer form="rect" position={[-5,2,1]} scale={[3,5]} intensity={1.4} color="#d9e1e7"/><Lightformer form="rect" position={[5,3,-4]} scale={[3,4]} intensity={1.2} color="#eeeae2"/><Lightformer form="rect" position={[0,1.5,-6]} scale={[7,1]} intensity={.9} color="#f4f1e7"/></Environment>
 <directionalLight position={[2,6,4]} color="#f2f0e8" intensity={1.1} castShadow shadow-mapSize-width={quality==="ultra"?3072:1024} shadow-mapSize-height={quality==="ultra"?3072:1024} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-.0002} shadow-normalBias={.012} shadow-camera-far={55} shadow-radius={3}/></>}
 <Suspense fallback={null}>
 {scene!=="pitch"&&<InteriorMaterials>
 {scene==="bus"&&<Bus onOpen={()=>onSelect("identity")} exiting={exiting} onExit={onExit}/>}
 {scene==="entrance"&&<Entrance onSelect={onSelect}/>}
 {scene==="museum"&&<Museum selected={selected} discovered={discovered} onSelect={onSelect}/>}
 {scene==="locker"&&<LockerRoom selected={selected} onSelect={onSelect}/>}
 {scene==="tunnel"&&<Tunnel onSelect={onSelect}/>}
 </InteriorMaterials>}
 {scene==="pitch"&&<PitchVista high={quality==="ultra"}/>}
 <CameraMotion scene={scene} selected={selected} exiting={exiting} onExitComplete={onExitComplete}/><SceneReady scene={scene} onReady={stageReady}/>
 </Suspense><AdaptiveDpr high={quality==="ultra"} supersample={scene!=="pitch"}/>{quality==="ultra"&&postReady&&<Suspense fallback={null}><MatchPost high interior={scene!=="pitch"}/></Suspense>}</Canvas></Boundary><Loading/></div>;
}
