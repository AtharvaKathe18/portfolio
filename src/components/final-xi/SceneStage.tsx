"use client";
import {Canvas,useThree,useFrame} from "@react-three/fiber";
import {Environment,Lightformer,useProgress} from "@react-three/drei";
import {Component, lazy,Suspense,useEffect,useLayoutEffect,useMemo,useRef,useState,useCallback,type ReactNode,type RefObject} from "react";
import {Matrix4,Object3D,Quaternion,Vector3} from "three";
import {playStadiumCue} from "./stadium-audio";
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
// Align the real destination's entrance frame to the outgoing doorway.
// A keyed room survives promotion from preview to active world.
const connections:Partial<Record<SceneId,{destination:SceneId;position:V;rotation:number;arrival:V}>>={
 bus:{destination:"entrance",position:[10.33,-.60,-6.83],rotation:-Math.PI/2,arrival:[0,1.65,7.18]},
 entrance:{destination:"museum",position:[0,0,-20.55],rotation:0,arrival:[0,1.72,6.40]},
 museum:{destination:"locker",position:[0,0,14.10],rotation:Math.PI,arrival:[0,1.72,6.35]},
 locker:{destination:"tunnel",position:[0,0,15.05],rotation:Math.PI,arrival:[0,1.72,7.30]}
};
function ConnectedRoomReady({id,ready}:{id:SceneId;ready:RefObject<SceneId|null>}){
 const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>{ready.current=id;invalidate();return()=>{if(ready.current===id)ready.current=null;};},[id,ready,invalidate]);
 return null;
}
const fov=(scene:SceneId)=>scene==="pitch"?46:scene==="museum"?50:scene==="locker"?47:scene==="bus"?47:45;
function CameraMotion({scene,selected,exiting,onExitComplete,walking,onWalkComplete,onDoorOpen,previewReady,arrivedFrom,ready}:{scene:SceneId;selected:string|null;exiting:boolean;onExitComplete?:()=>void;walking:boolean;onWalkComplete?:()=>void;onDoorOpen:()=>void;previewReady:RefObject<SceneId|null>;arrivedFrom:SceneId|null;ready:boolean}){
 const {camera,size,invalidate}=useThree();const guided=useJourney(s=>s.guided);
 const aim=useMemo(()=>new Vector3(),[]),base=useMemo(()=>new Vector3(),[]),lastScene=useRef<SceneId|null>(null);
 const orientation=useMemo(()=>new Quaternion(),[]),lastStep=useMemo(()=>new Vector3(),[]),steps=useRef({distance:0,index:0,arrival:false});
 const busFov=Math.min(exiting?53:47,2*Math.atan(Math.tan(Math.PI*46/180)/Math.max(1,size.width/Math.max(1,size.height)))*180/Math.PI);
 const {apply,reset}=useExploreCamera(scene==="bus"?busFov:fov(scene));
 useFrame((_,dt)=>{
  const travel=Math.hypot(base.x-lastStep.x,base.z-lastStep.z);lastStep.copy(base);
  const state=steps.current,stairs=scene==="bus"&&exiting&&base.x>1.30;
  if((walking||exiting||state.arrival)&&travel>0&&travel<.75){state.distance+=travel;const stride=stairs?.44:.68;if(state.distance>=stride){state.distance%=stride;state.index++;playStadiumCue(stairs?"stairs":"step",stairs?.54:.37,state.index%2?.96:1.05);}}
  else if(!walking&&!exiting&&!state.arrival)state.distance=0;
  camera.position.copy(base);
  // The walking camera has a fixed horizon. No per-frame head bob, damping,
  // or look-at vector crossing the camera; orientation comes from the timeline.
  if(walking||exiting){camera.quaternion.copy(orientation);}
  else{camera.lookAt(aim);apply(dt);orientation.copy(camera.quaternion);}
 });
 useLayoutEffect(()=>{
  const spec=path[scene],reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fresh=lastScene.current!==scene;
  if(fresh){const link=arrivedFrom?connections[arrivedFrom]:undefined;const entry=link?.destination===scene?link.arrival:spec.start;base.set(...entry);lastStep.copy(base);steps.current.distance=0;steps.current.arrival=!!arrivedFrom&&scene!=="pitch"&&!reduced;aim.set(...spec.look);camera.position.copy(base);camera.lookAt(aim);orientation.copy(camera.quaternion);lastScene.current=scene;invalidate();}
  if(!ready)return;
  if(walking||exiting)steps.current.arrival=false;
  if(selected)steps.current.arrival=false;
  reset();
  if((scene==="bus"&&exiting)||(walking&&scene!=="bus"&&scene!=="pitch")){
   const complete=scene==="bus"?onExitComplete:onWalkComplete;
   const tl=gsap.timeline({onUpdate:()=>invalidate(),onComplete:complete});
   let waitTimer:number|undefined;
   const openWhenReady=()=>{
    const next=connections[scene]?.destination;
    if(!next||previewReady.current===next){onDoorOpen();return;}
    // Never open onto an unloaded room. Hold at the signed door until its actual geometry is ready.
    tl.pause();const started=performance.now();
    waitTimer=window.setInterval(()=>{if(previewReady.current===next){clearInterval(waitTimer);onDoorOpen();tl.resume();}else if(performance.now()-started>12000){clearInterval(waitTimer);tl.kill();complete?.();}},80);
   };
   const turn=(from:V,to:V,duration=.45)=>{
    const target=new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(new Vector3(...from),new Vector3(...to),new Vector3(0,1,0)));
    const initial=new Quaternion(),p={t:0};
    tl.to(p,{t:1,duration:reduced?0:duration,ease:"sine.inOut",onStart:()=>{initial.copy(orientation);},onUpdate:()=>{orientation.slerpQuaternions(initial,target,p.t);}});
   };
   let from:V=[base.x,base.y,base.z];
   const walk=(to:V,face=true)=>{
    const distance=Math.hypot(to[0]-from[0],to[2]-from[2]);
    if(distance<.03&&Math.abs(to[1]-from[1])<.03)return;
    if(face&&distance>.03)turn(from,[to[0]+(to[0]-from[0])/distance*2,from[1],to[2]+(to[2]-from[2])/distance*2],.35);
    tl.to(base,{x:to[0],y:to[1],z:to[2],duration:reduced?0:Math.max(.35,Math.min(2.45,distance/3.1)),ease:"sine.inOut"});
    from=to;
   };
   const pause=(seconds:number)=>{const hold={value:0};tl.to(hold,{value:1,duration:reduced?0:seconds});};
   if(scene==="bus"){
    walk([0,1.65,-6.83]);
    turn(from,[2.0,1.95,-6.83],.55);
    pause(.18);tl.call(openWhenReady);pause(.75);
    turn(from,[5.8,1.65,-6.83],.3);
    walk([1.65,1.48,-6.83],false);walk([2.35,1.20,-6.83],false);walk([3.15,1.05,-6.83],false);
   }else{
    const approach:V=scene==="entrance"?[0,1.72,-10.65]:scene==="museum"?[0,1.72,4.15]:scene==="locker"?[0,1.72,4.55]:[0,1.72,-12.75];
    const threshold:V=scene==="entrance"?[0,1.72,-14.15]:scene==="tunnel"?[0,1.72,-16.1]:[0,1.72,7.75];
    const doorZ=scene==="entrance"?-13.25:scene==="tunnel"?-15.37:6.85;
    if(scene==="locker"&&from[2]<3.7){walk([4.38,1.72,1.55]);walk([4.38,1.72,4.55]);}
    if(scene==="entrance"){walk([0,1.72,-5.4]);}
    if(scene==="tunnel"){walk([0,1.72,-6.8]);}
    walk(approach);
    // Read the name on the closed door before it opens, then enter.
    turn(from,[0,2.42,doorZ],.45);pause(.22);
    tl.call(openWhenReady);pause(.72);
    turn(from,[0,1.72,threshold[2]],.32);
    walk(threshold,false);
   }
   return()=>{if(waitTimer!==undefined)clearInterval(waitTimer);tl.kill()};
  }
  let to:V=spec.end,look:V=spec.look;
  if(scene==="museum"&&selected){const i=trophies.findIndex(t=>t.id===selected);if(i>=0){const cols=Math.ceil(trophies.length/2),x=(i%cols-(cols-1)/2)*2.03,y=i<cols?1.42:3.20;to=[x+.55,y+.27,-.20];look=[x,y,-3.1];}}
  if(scene==="locker"&&selected){const i=lockers.findIndex(t=>t.id===selected);if(i>=0){const x=lockerX(i);to=[x+.25,1.7,1.65];look=[x+.45,1.45,-3.25];}}
  if(scene==="entrance"&&selected){const i=["languages","systems","education","opensource"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1.5-Math.floor(i/2)*5.5;to=[side*1.1,1.8,z+1.3];look=[side*4.72,1.85,z];}}
  if(scene==="tunnel"&&selected){const i=["resume","github","linkedin","contact"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1-Math.floor(i/2)*5;to=[side*.35,1.85,z+1.6];look=[side*3.43,1.87,z];}}
  const duration=reduced?0:guided?(selected?0.9:1.65):.45;
  const tl=gsap.timeline({onUpdate:()=>invalidate(),onComplete:()=>{steps.current.arrival=false;}});tl.to(base,{x:to[0],y:to[1],z:to[2],duration,ease:"power2.inOut"},0).to(aim,{x:look[0],y:look[1],z:look[2],duration,ease:"power2.inOut"},0);
  return()=>{tl.kill()};
 },[base,aim,scene,selected,guided,reset,exiting,onExitComplete,invalidate,walking,onWalkComplete,onDoorOpen,orientation,previewReady,arrivedFrom,ready,camera,lastStep]);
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
export default function SceneStage({scene,selected,onSelect,onFallback,onReady,exiting=false,onExit,onExitComplete,walking=false,onWalkComplete,arrivedFrom=null}:{scene:SceneId;selected:string|null;onSelect:(id:string)=>void;onFallback:()=>void;onReady:(scene:SceneId)=>void;exiting?:boolean;onExit?:()=>void;onExitComplete?:()=>void;walking?:boolean;onWalkComplete?:()=>void;arrivedFrom?:SceneId|null}){
 const quality=useJourney(s=>s.quality),discovered=useJourney(s=>s.discovered);
 const [readyScene,setReadyScene]=useState<SceneId|null>(null),[postReady,setPostReady]=useState(false);
 const [openedDoor,setOpenedDoor]=useState<SceneId|null>(null),[closedArrival,setClosedArrival]=useState<SceneId|null>(null);
 const openDoor=useCallback(()=>{setOpenedDoor(scene);playStadiumCue("door",.60);},[scene]);
 useEffect(()=>{if(!walking&&!exiting)setOpenedDoor(null);},[scene,walking,exiting]);
 useEffect(()=>{setClosedArrival(null);},[scene]);
 useEffect(()=>{if(readyScene!==scene)return;const timer=window.setTimeout(()=>setClosedArrival(scene),2100);return()=>clearTimeout(timer);},[scene,readyScene]);
 const doorOpen=openedDoor===scene&&(walking||exiting),arriving=!!arrivedFrom&&closedArrival!==scene&&!walking&&!exiting;
 const link=(walking||exiting)?connections[scene]:undefined,previewReady=useRef<SceneId|null>(null);
 const rooms:SceneId[]=scene==="pitch"?[]:[scene,...(link?[link.destination]:[])];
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
 {rooms.map(id=>{
  const preview=id!==scene,transform=preview?link:undefined;
  const select=preview?()=>undefined:onSelect;
  const enter=preview||arriving,connected=!preview&&!!link,entryConnected=preview||arriving;
  return <Suspense key={id} fallback={null}><group position={transform?.position??[0,0,0]} rotation={[0,transform?.rotation??0,0]}>
   {id==="bus"&&<Bus onOpen={()=>select("identity")} exiting={exiting} doorOpen={doorOpen} connected={connected} onExit={onExit}/>}
   {id==="entrance"&&<Entrance onSelect={select} walking={!preview&&doorOpen} arriving={enter} connected={connected} entryConnected={entryConnected}/>}
   {id==="museum"&&<Museum selected={preview?null:selected} discovered={discovered} onSelect={select} walking={!preview&&doorOpen} arriving={enter} connected={connected} entryConnected={entryConnected}/>}
   {id==="locker"&&<LockerRoom selected={preview?null:selected} onSelect={select} walking={!preview&&doorOpen} arriving={enter} connected={connected} entryConnected={entryConnected}/>}
   {id==="tunnel"&&<Tunnel onSelect={select} walking={!preview&&doorOpen} arriving={enter} entryConnected={entryConnected}/>}
   {preview?<ConnectedRoomReady id={id} ready={previewReady}/>:<SceneReady scene={scene} onReady={stageReady}/>}
  </group></Suspense>;
 })}
 </InteriorMaterials>}
 {scene==="pitch"&&<PitchVista high={quality==="ultra"}/>}
 {scene==="bus"&&<CoachShadowCache high={quality==="ultra"}/>}
 <CameraMotion scene={scene} selected={selected} exiting={exiting} onExitComplete={onExitComplete} walking={walking} onWalkComplete={onWalkComplete} onDoorOpen={openDoor} previewReady={previewReady} arrivedFrom={arrivedFrom} ready={readyScene===scene}/>{scene==="pitch"&&<SceneReady scene={scene} onReady={stageReady}/>}
 </Suspense><AdaptiveDpr high={quality==="ultra"} supersample={scene!=="pitch"&&scene!=="bus"} coach={scene==="bus"}/>{scene!=="bus"&&quality==="ultra"&&postReady&&<Suspense fallback={null}><MatchPost high interior={scene!=="pitch"}/></Suspense>}</Canvas></Boundary><Loading/></div>;
}
