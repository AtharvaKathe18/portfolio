"use client";
import {Canvas,useThree,useFrame} from "@react-three/fiber";
import {Environment,Lightformer,useProgress} from "@react-three/drei";
import {Component, lazy,Suspense,useEffect,useMemo,useRef,useState,useCallback,type ReactNode} from "react";
import {Object3D,Quaternion,Vector3} from "three";
import {useExploreCamera} from "./useExploreCamera";
import AdaptiveDpr from "./AdaptiveDpr";
import {useGLTF,useTexture} from "@react-three/drei";
import gsap from "gsap";
import type {SceneId} from "./content";
import {trophies,lockers,lockerX} from "./content";
import {useJourney} from "./store";
import {InteriorMaterials,materialUrls} from "./scenes/architecture";
import {sceneLoaders,preloadScene} from "./sceneLoaders";
const MatchPost=lazy(()=>import("@/components/game/MatchPost").then(m=>({default:m.MatchPost})));
const Bus=lazy(sceneLoaders.bus),Entrance=lazy(sceneLoaders.entrance),Museum=lazy(sceneLoaders.museum),LockerRoom=lazy(sceneLoaders.locker),Tunnel=lazy(sceneLoaders.tunnel),PitchVista=lazy(sceneLoaders.pitch);
const sequence:SceneId[]=["bus","entrance","museum","locker","tunnel","pitch"];
const preloaded=new Set<SceneId>();
// One small shared scan pack is cached across all rooms.
if(typeof window!=="undefined"){useTexture.preload(materialUrls);useGLTF.preload("/matchday/coach-seat-v3.glb",false,false);useGLTF.preload("/matchday/coach-cabin-v1.glb",false,false);}
function preloadNext(scene:SceneId){
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
 if(connection?.saveData||connection?.effectiveType==="2g"||connection?.effectiveType==="slow-2g")return;
 const next=sequence[sequence.indexOf(scene)+1];if(!next||preloaded.has(next))return;
 preloaded.add(next);preloadScene(next);
 if(next==="locker")useGLTF.preload("/matchday/athlete-opt-v1.glb",false,true);
 if(next==="pitch"){if(useJourney.getState().quality==="ultra")useTexture.preload(["/matchday/turf-color.webp","/matchday/turf-normal.webp","/matchday/turf-roughness.webp"]);else for(const url of ["/matchday/turf-color-v1.ktx2","/matchday/turf-normal-v1.ktx2","/matchday/turf-roughness-v1.ktx2","/matchday/basis-v1/basis_transcoder.js","/matchday/basis-v1/basis_transcoder.wasm"])void fetch(url,{cache:"force-cache"}).then(r=>r.arrayBuffer()).catch(()=>undefined);useTexture.preload("/matchday/real-match-photograph.jpg");useGLTF.preload("/matchday/athlete-opt-v1.glb",false,true);}
}
function useScenePrefetch(scene:SceneId,ready:boolean){
 useEffect(()=>{if(!ready)return;const win=window as Window & {requestIdleCallback?:(cb:()=>void,options?:{timeout:number})=>number;cancelIdleCallback?:(id:number)=>void};let id:number|undefined;const queue=()=>{id=win.requestIdleCallback?win.requestIdleCallback(()=>preloadNext(scene),{timeout:3500}):window.setTimeout(()=>preloadNext(scene),600);};const delay=window.setTimeout(queue,scene==="bus"?2400:0);return()=>{clearTimeout(delay);if(id===undefined)return;if(win.cancelIdleCallback)win.cancelIdleCallback(id);else clearTimeout(id);};},[scene,ready]);
}
type V=[number,number,number];
const path:Record<SceneId,{start:V;end:V;look:V}>={
 bus:{start:[.02,1.72,3.43],end:[0,1.70,-1.31],look:[.08,1.59,-7.45]},
 entrance:{start:[0,1.72,7.03],end:[0,1.84,1.75],look:[0,1.8,-12]},
 museum:{start:[0,1.72,6.52],end:[0,2.05,3.35],look:[0,2.22,-3]},
 locker:{start:[0,1.72,6.48],end:[0,1.98,4.9],look:[0,1.65,-3.2]},
 tunnel:{start:[0,1.72,7.45],end:[0,1.70,-.6],look:[0,1.7,-15.8]},
 pitch:{start:[-12,7,34],end:[-7,4.2,26],look:[0,1.7,0]}
};
const fov=(scene:SceneId)=>scene==="pitch"?46:scene==="museum"?50:scene==="locker"?47:scene==="bus"?47:45;
function CameraMotion({scene,selected,exiting,onExitComplete,walking,onWalkComplete}:{scene:SceneId;selected:string|null;exiting:boolean;onExitComplete?:()=>void;walking:boolean;onWalkComplete?:()=>void}){
 const {camera,size,invalidate}=useThree();const guided=useJourney(s=>s.guided);
 const aim=useMemo(()=>new Vector3(),[]),base=useMemo(()=>new Vector3(),[]),lastScene=useRef<SceneId|null>(null);
 const previous=useMemo(()=>new Vector3(),[]),orientation=useMemo(()=>new Quaternion(),[]),stride=useRef(0),arriving=useRef(false);
 const busFov=Math.min(exiting?53:47,2*Math.atan(Math.tan(Math.PI*46/180)/Math.max(1,size.width/Math.max(1,size.height)))*180/Math.PI);
 const {apply,reset}=useExploreCamera(scene==="bus"?busFov:fov(scene));
 useFrame((_,dt)=>{
  const distance=Math.min(.12,previous.distanceTo(base));previous.copy(base);
  camera.position.copy(base);camera.lookAt(aim);
  if(walking||exiting){orientation.slerp(camera.quaternion,1-Math.exp(-Math.min(dt,.1)*9));camera.quaternion.copy(orientation);}else orientation.copy(camera.quaternion);
  if((walking||exiting||arriving.current)&&distance>0){stride.current+=distance;camera.position.y+=Math.sin(stride.current*8)*Math.min(.026,distance*.9);}
  if(!walking&&!exiting)apply(dt);
 });
 useEffect(()=>{
  const spec=path[scene],reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fresh=lastScene.current!==scene;
  if(fresh){base.set(...spec.start);aim.set(...spec.look);previous.copy(base);stride.current=0;lastScene.current=scene;}
  arriving.current=fresh&&guided&&!reduced&&scene!=="pitch";
  reset();
  if(scene==="bus"&&exiting){
   const tl=gsap.timeline({onUpdate:()=>invalidate(),onComplete:onExitComplete});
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
  if(walking&&scene!=="bus"&&scene!=="pitch"){
   // Route around the actual furniture and approach the visible doorway.
   // Rotate toward each waypoint first, then take short eye-level steps.
   const route:V[]=scene==="entrance"?[[0,1.72,-5.5],[0,1.72,-13.65]]:
    scene==="museum"?[[0,1.75,3.9],[0,1.72,7.30]]:
    scene==="locker"?(base.z<3.7?[[4.38,1.72,1.55],[4.38,1.72,4.5],[0,1.72,5.15],[0,1.72,7.30]]:[[0,1.72,5.35],[0,1.72,7.30]]):
    [[0,1.72,-7.2],[0,1.72,-15.8]];
   const tl=gsap.timeline({onUpdate:()=>invalidate(),onComplete:onWalkComplete});
   if(reduced){tl.to(base,{duration:0,x:route[route.length-1][0],y:route[route.length-1][1],z:route[route.length-1][2]});}
   else{
    let from:V=[base.x,base.y,base.z];
    for(const [i,to] of route.entries()){
     const dx=to[0]-from[0],dz=to[2]-from[2],length=Math.hypot(dx,dz);
     if(length<.08)continue;
     const direction:[number,number]=[dx/length,dz/length];
     const look:V=[to[0]+direction[0]*2,1.65,to[2]+direction[1]*2];
     // The turn is a damped quaternion rotation, not a cut to a new viewpoint.
     tl.call(()=>{aim.set(...look);});
     tl.to(base,{x:to[0],y:to[1],z:to[2],duration:Math.max(.5,Math.min(2.25,length/3.3)),ease:i===0?"power1.inOut":"power1.out"});
     from=to;
    }
   }
   return()=>{tl.kill()};
  }
  let to:V=spec.end,look:V=spec.look;
  if(scene==="museum"&&selected){const i=trophies.findIndex(t=>t.id===selected);if(i>=0){const cols=Math.ceil(trophies.length/2),x=(i%cols-(cols-1)/2)*2.03,y=i<cols?1.42:3.20;to=[x+.55,y+.27,-.20];look=[x,y,-3.1];}}
  if(scene==="locker"&&selected){const i=lockers.findIndex(t=>t.id===selected);if(i>=0){const x=lockerX(i);to=[x+.25,1.7,1.65];look=[x+.45,1.45,-3.25];}}
  if(scene==="entrance"&&selected){const i=["languages","systems","education","opensource"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1.5-Math.floor(i/2)*5.5;to=[side*1.1,1.8,z+1.3];look=[side*4.72,1.85,z];}}
  if(scene==="tunnel"&&selected){const i=["resume","github","linkedin","contact"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1-Math.floor(i/2)*5;to=[side*.35,1.85,z+1.6];look=[side*3.43,1.87,z];}}
  const duration=reduced?0:guided?(selected?0.9:1.65):.45;
  const tl=gsap.timeline({onUpdate:()=>invalidate(),onComplete:()=>{arriving.current=false;invalidate();}});tl.to(base,{x:to[0],y:to[1],z:to[2],duration,ease:"power2.inOut"},0).to(aim,{x:look[0],y:look[1],z:look[2],duration,ease:"power2.inOut"},0);
  return()=>{tl.kill()};
 },[base,aim,scene,selected,guided,reset,exiting,onExitComplete,invalidate,walking,onWalkComplete]);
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
  done();const warm=scene==="bus"?undefined:window.setTimeout(()=>{if(!cancelled)void gl.compileAsync(world,camera).catch(()=>undefined);},350);
  return()=>{cancelled=true;clearTimeout(warm);cancelAnimationFrame(frame);};
 },[scene,onReady,gl,world,camera]);
 return null;
}
// Fixture-height lighting, with actual cast shadows from the seat, cabinet and
// locker geometry. Unlike the old outdoor directional light, it originates
// inside each room and points toward the architectural surfaces.
const roomLights: Record<Exclude<SceneId,"pitch">,{key:V;target:V;fill:V;fillTarget:V;power:number;angle:number}>={
 bus:{key:[.18,2.38,.7],target:[-.28,.55,-1.55],fill:[-.5,2.32,-4.65],fillTarget:[.35,.75,-6.8],power:15,angle:1.02},
 entrance:{key:[-.8,3.22,1.2],target:[0,.8,-2.6],fill:[1.8,3.22,-8.9],fillTarget:[0,1.1,-11.4],power:42,angle:1.05},
 museum:{key:[-2.1,4.10,.7],target:[-2,1.2,-2.8],fill:[3.0,4.10,.75],fillTarget:[3,1.35,-2.8],power:48,angle:1.12},
 locker:{key:[-2.7,3.40,1.3],target:[-1.0,1.0,-2.5],fill:[2.7,3.40,1.3],fillTarget:[1.0,1.0,-2.5],power:46,angle:1.08},
 tunnel:{key:[-.8,3.2,-1.5],target:[0,.8,-5],fill:[.9,3.2,-11.3],fillTarget:[0,.9,-14],power:32,angle:.86}
};
function RoomLighting({scene,high}:{scene:Exclude<SceneId,"pitch">;high:boolean}){
 const spec=roomLights[scene];
 const targets=useMemo(()=>{const a=new Object3D(),b=new Object3D();a.position.set(...spec.target);b.position.set(...spec.fillTarget);return [a,b] as const},[spec]);
 return <>
  <primitive object={targets[0]}/><primitive object={targets[1]}/>
  <ambientLight intensity={scene==="bus"?.40:.16}/><hemisphereLight args={["#eeeee8","#8e897e",scene==="bus"?.65:.52]}/>
  <spotLight position={spec.key} target={targets[0]} color="#fff2df" intensity={spec.power} angle={spec.angle} penumbra={.72} decay={2} distance={17} castShadow shadow-mapSize-width={high&&scene!=="bus"?2048:1024} shadow-mapSize-height={high&&scene!=="bus"?2048:1024} shadow-camera-near={.15} shadow-camera-far={19} shadow-bias={-.00012} shadow-normalBias={.014} shadow-radius={3}/>
  <spotLight position={spec.fill} target={targets[1]} color="#f2f5f4" intensity={spec.power*.68} angle={spec.angle} penumbra={.83} decay={2} distance={17} castShadow={high&&scene!=="bus"} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-near={.15} shadow-camera-far={19} shadow-bias={-.00015} shadow-normalBias={.014}/>
 </>;
}
// The coach lighting and cabin are static. Cache its shadow map after loading;
// other rooms and gameplay retain normal dynamic shadows.
function CoachShadowCache({high}:{high:boolean}){
 const {gl,invalidate}=useThree();
 useEffect(()=>{gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;invalidate();return()=>{gl.shadowMap.autoUpdate=true;gl.shadowMap.needsUpdate=true;invalidate();};},[gl,invalidate,high]);
 return null;
}
export default function SceneStage({scene,selected,onSelect,onFallback,onReady,exiting=false,onExit,onExitComplete,walking=false,onWalkComplete}:{scene:SceneId;selected:string|null;onSelect:(id:string)=>void;onFallback:()=>void;onReady:(scene:SceneId)=>void;exiting?:boolean;onExit?:()=>void;onExitComplete?:()=>void;walking?:boolean;onWalkComplete?:()=>void}){
 const quality=useJourney(s=>s.quality),discovered=useJourney(s=>s.discovered);
 const [readyScene,setReadyScene]=useState<SceneId|null>(null),[postReady,setPostReady]=useState(false);
 useEffect(()=>{if(readyScene===null||quality!=="ultra")return;const timer=window.setTimeout(()=>setPostReady(true),300);return()=>clearTimeout(timer);},[readyScene,quality]);
 const stageReady=useCallback((id:SceneId)=>{setReadyScene(id);onReady(id);},[onReady]);
 useScenePrefetch(scene,readyScene===scene);
 const fallback=<div className="xi-graphics-fallback"><p>3D graphics are unavailable on this device.</p><button onClick={onFallback}>Open real photo view</button></div>;
 return <div className="xi-stage"><Boundary fallback={fallback} scene={scene}><Canvas shadows frameloop={scene==="bus"?"demand":"always"} dpr={scene==="bus"?1:quality==="ultra"?[1,2]:[1,1.25]} gl={{antialias:scene==="bus"||quality!=="ultra",powerPreference:"high-performance"}} camera={{position:path[scene].start,fov:fov(scene),near:.05,far:180}} fallback={fallback}>
 {scene!=="pitch"&&<><color attach="background" args={["#151b20"]}/><RoomLighting scene={scene} high={quality==="ultra"}/>
 <Environment resolution={scene==="bus"?128:quality==="ultra"?256:64} frames={1} environmentIntensity={scene==="bus"?.57:.78}><Lightformer form="rect" position={[0,5,2]} rotation={[Math.PI/2,0,0]} scale={[9,6]} intensity={2.4} color="#f0ede5"/><Lightformer form="rect" position={[-5,2,1]} scale={[3,5]} intensity={1.4} color="#d9e1e7"/><Lightformer form="rect" position={[5,3,-4]} scale={[3,4]} intensity={1.2} color="#eeeae2"/><Lightformer form="rect" position={[0,1.5,-6]} scale={[7,1]} intensity={.9} color="#f4f1e7"/></Environment>
 </>}
 <Suspense fallback={null}>
 {scene!=="pitch"&&<InteriorMaterials>
 {scene==="bus"&&<Bus onOpen={()=>onSelect("identity")} exiting={exiting} onExit={onExit}/>}
 {scene==="entrance"&&<Entrance onSelect={onSelect} walking={walking}/>}
 {scene==="museum"&&<Museum selected={selected} discovered={discovered} onSelect={onSelect} walking={walking}/>}
 {scene==="locker"&&<LockerRoom selected={selected} onSelect={onSelect} walking={walking}/>}
 {scene==="tunnel"&&<Tunnel onSelect={onSelect}/>}
 </InteriorMaterials>}
 {scene==="pitch"&&<PitchVista high={quality==="ultra"}/>}
 {scene==="bus"&&<CoachShadowCache high={quality==="ultra"}/>}
 <CameraMotion scene={scene} selected={selected} exiting={exiting} onExitComplete={onExitComplete} walking={walking} onWalkComplete={onWalkComplete}/><SceneReady scene={scene} onReady={stageReady}/>
 </Suspense><AdaptiveDpr high={quality==="ultra"} supersample={scene!=="pitch"&&scene!=="bus"} coach={scene==="bus"}/>{scene!=="bus"&&quality==="ultra"&&postReady&&<Suspense fallback={null}><MatchPost high interior={scene!=="pitch"}/></Suspense>}</Canvas></Boundary><Loading/></div>;
}
