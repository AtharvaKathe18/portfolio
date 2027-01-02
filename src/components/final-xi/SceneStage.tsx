"use client";
import {Canvas,useThree,useFrame} from "@react-three/fiber";
import {Environment,Lightformer,useProgress} from "@react-three/drei";
import {Component, lazy,Suspense,useEffect,useLayoutEffect,useMemo,useRef,useState,useCallback,type ReactNode,type RefObject} from "react";
import {Group,Matrix4,Mesh,Object3D,Quaternion,Texture,Vector3,PerspectiveCamera} from "three";
import {playStadiumCue} from "./stadium-audio";
import {useExploreCamera} from "./useExploreCamera";
import AdaptiveDpr from "./AdaptiveDpr";
import {useGLTF,useTexture} from "@react-three/drei";
import gsap from "gsap";
import type {SceneId} from "./content";
import {trophies,lockers,lockerX} from "./content";
import {useJourney} from "./store";
import {MatchLighting} from "@/components/game/MatchArena";
import {InteriorMaterials,materialUrls} from "./scenes/architecture";
import {sceneLoaders,preloadScene} from "./sceneLoaders";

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
 pitch:{start:[-35.7,1.72,50],end:[-33,2.1,50],look:[15,2.4,50]}
};
// Align the real destination's entrance frame to the outgoing doorway.
// A keyed room survives promotion from preview to active world.
const connections:Partial<Record<SceneId,{destination:SceneId;position:V;rotation:number;arrival:V}>>={
 bus:{destination:"entrance",position:[12.98,-.60,-6.83],rotation:-Math.PI/2,arrival:[0,1.65,6.68]},
 entrance:{destination:"museum",position:[0,0,-20.55],rotation:0,arrival:[0,1.72,6.40]},
 museum:{destination:"locker",position:[0,0,14.10],rotation:Math.PI,arrival:[0,1.72,6.35]},
 locker:{destination:"tunnel",position:[0,0,15.05],rotation:Math.PI,arrival:[0,1.72,7.30]},
 tunnel:{destination:"pitch",position:[-50,0,-51.8],rotation:Math.PI/2,arrival:[-35.7,1.72,50]}
};
function ConnectedRoomReady({id,ready,root,onPrepared}:{id:SceneId;ready:RefObject<SceneId|null>;root:RefObject<Group|null>;onPrepared:(id:SceneId)=>void}){
 const {gl,camera,scene,invalidate}=useThree();
 useEffect(()=>{let cancelled=false;const group=root.current;if(!group)return;
  // Warm destination shaders and upload textures before initiating movement.
  const done=()=>{if(cancelled)return;ready.current=id;onPrepared(id);invalidate();};
  // Material programs are compiled up front, and texture data is uploaded before opening the door.
  const textures=new Set<Texture>();group.traverse(object=>{if(object instanceof Mesh){for(const material of Array.isArray(object.material)?object.material:[object.material])for(const value of Object.values(material))if(value instanceof Texture)textures.add(value);}});
  void gl.compileAsync(group,camera,scene).then(async()=>{for(const texture of textures){if(cancelled)return;gl.initTexture(texture);await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));}done();},done).catch(done);
  return()=>{cancelled=true;if(ready.current===id)ready.current=null;};
 },[id,ready,root,onPrepared,gl,camera,scene,invalidate]);
 return null;
}
const fov=(scene:SceneId)=>scene==="pitch"?74:scene==="museum"?50:scene==="locker"?47:scene==="bus"?47:45;
function CameraMotion({scene,selected,exiting,onExitComplete,walking,onWalkComplete,onDoorOpen,onStadiumDoorOpen,arrivedFrom,ready}:{scene:SceneId;selected:string|null;exiting:boolean;onExitComplete?:()=>void;walking:boolean;onWalkComplete?:()=>void;onDoorOpen:()=>void;onStadiumDoorOpen:()=>void;arrivedFrom:SceneId|null;ready:boolean}){
 const {camera,size,invalidate}=useThree();const guided=useJourney(s=>s.guided);
 const aim=useMemo(()=>new Vector3(),[]),base=useMemo(()=>new Vector3(),[]),lastScene=useRef<SceneId|null>(null);
 const activeTimeline=useRef<gsap.core.Timeline|null>(null);
 const orientation=useMemo(()=>new Quaternion(),[]),lastStep=useMemo(()=>new Vector3(),[]),steps=useRef({distance:0,index:0,arrival:false});
 const busFov=Math.min(exiting?53:47,2*Math.atan(Math.tan(Math.PI*46/180)/Math.max(1,size.width/Math.max(1,size.height)))*180/Math.PI);
 const exteriorFov=Math.min(82,Math.max(54,2*Math.atan(Math.tan(Math.PI/6)/Math.max(.35,size.width/Math.max(1,size.height)))*180/Math.PI));
 const {apply,reset}=useExploreCamera(scene==="bus"?busFov:fov(scene));
 useFrame((_,dt)=>{
  const timeline=activeTimeline.current;
  if(timeline&&timeline.totalProgress()<1){timeline.totalTime(Math.min(timeline.totalDuration(),timeline.totalTime()+Math.min(dt,1/30)));invalidate();}
  const travel=Math.hypot(base.x-lastStep.x,base.z-lastStep.z);lastStep.copy(base);
  const state=steps.current,stairs=scene==="bus"&&exiting&&base.x>1.30;
  if((walking||exiting||state.arrival)&&travel>0&&travel<.75){state.distance+=travel;const stride=stairs?.44:.68;if(state.distance>=stride){state.distance%=stride;state.index++;playStadiumCue(stairs?"stairs":"step",stairs?.54:.37,state.index%2?.96:1.05);}}
  else if(!walking&&!exiting&&!state.arrival)state.distance=0;
  camera.position.copy(base);
  // The walking camera has a fixed horizon. No per-frame head bob, damping,
  // or look-at vector crossing the camera; orientation comes from the timeline.
  if(walking||exiting){camera.quaternion.copy(orientation);if(camera instanceof PerspectiveCamera){const target=scene==="tunnel"?74:scene==="bus"?(base.x>1.2?exteriorFov:busFov):fov(scene);if(Math.abs(camera.fov-target)>.05){camera.fov+= (target-camera.fov)*Math.min(dt*6,1);camera.updateProjectionMatrix();}}}
  else{camera.lookAt(aim);apply(dt);orientation.copy(camera.quaternion);}
 });
 useLayoutEffect(()=>{
  const spec=path[scene],reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fresh=lastScene.current!==scene;
  if(fresh){const link=arrivedFrom?connections[arrivedFrom]:undefined;const entry=link?.destination===scene?link.arrival:spec.start;base.set(...entry);lastStep.copy(base);steps.current.distance=0;steps.current.arrival=!!arrivedFrom&&!reduced;aim.set(...spec.look);camera.position.copy(base);camera.lookAt(aim);orientation.copy(camera.quaternion);lastScene.current=scene;invalidate();}
  if(!ready)return;
  if(walking||exiting)steps.current.arrival=false;
  if(selected)steps.current.arrival=false;
  reset(fresh);
  if((scene==="bus"&&exiting)||(walking&&scene!=="bus"&&scene!=="pitch")){
   const complete=scene==="bus"?onExitComplete:onWalkComplete;
   const tl=gsap.timeline({paused:true,onComplete:complete});activeTimeline.current=tl;invalidate();
   const openWhenReady=()=>{onDoorOpen();};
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
    tl.to(base,{x:to[0],y:to[1],z:to[2],duration:reduced?0:Math.max(.35,Math.min(3.6,distance/3.1)),ease:"sine.inOut"});
    from=to;
   };
   const pause=(seconds:number)=>{const hold={value:0};tl.to(hold,{value:1,duration:reduced?0:seconds});};
   if(scene==="bus"){
    walk([0,1.65,-6.83]);
    turn(from,[2.0,1.95,-6.83],.55);
    pause(.18);tl.call(openWhenReady);pause(.75);
    // Descend onto the concourse, then approach the distinct stadium entrance.
    turn(from,[5.65,1.65,-6.83],.3);
    walk([1.65,1.48,-6.83],false);walk([2.35,1.20,-6.83],false);walk([3.15,1.05,-6.83],false);
    walk([3.65,1.05,-6.83],false);
    // Stop outside the swing radius, show the named doorway, then open it.
    turn(from,[5.65,1.60,-6.83],.38);pause(.2);tl.call(onStadiumDoorOpen);pause(.78);
    turn(from,[6.30,1.05,-6.83],.35);walk([6.30,1.05,-6.83],false);
   }else{
    const approach:V=scene==="entrance"?[0,1.72,-10.65]:scene==="museum"?[0,1.72,4.15]:scene==="locker"?[0,1.72,4.55]:[0,1.72,-12.75];
    const threshold:V=scene==="entrance"?[0,1.72,-14.15]:scene==="tunnel"?[0,1.72,-16.1]:[0,1.72,7.75];
    const doorZ=scene==="entrance"?-13.25:scene==="tunnel"?-15.37:6.85;
    if(scene==="locker"&&from[2]<3.7){walk([4.38,1.72,1.55]);walk([4.38,1.72,4.55]);}
    walk(approach);
    // Read the name on the closed door before it opens, then enter.
    turn(from,[0,2.42,doorZ],.45);pause(.22);
    tl.call(openWhenReady);pause(.72);
    turn(from,[0,1.72,threshold[2]],.32);
    walk(threshold,false);
   }
   return()=>{activeTimeline.current=null;tl.kill()};
  }
  let to:V=spec.end,look:V=spec.look;
  if(scene==="museum"&&selected){const i=trophies.findIndex(t=>t.id===selected);if(i>=0){const cols=Math.ceil(trophies.length/2),x=(i%cols-(cols-1)/2)*2.03,y=i<cols?1.42:3.20;to=[x+.55,y+.27,-.20];look=[x,y,-3.1];}}
  if(scene==="locker"&&selected){const i=lockers.findIndex(t=>t.id===selected);if(i>=0){const x=lockerX(i);to=[x+.25,1.7,1.65];look=[x+.45,1.45,-3.25];}}
  if(scene==="entrance"&&selected){const i=["languages","systems","education","opensource"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1.5-Math.floor(i/2)*5.5;to=[side*1.1,1.8,z+1.3];look=[side*4.72,1.85,z];}}
  if(scene==="tunnel"&&selected){const i=["resume","github","linkedin","contact"].indexOf(selected);if(i>=0){const side=i%2?1:-1,z=1-Math.floor(i/2)*5;to=[side*.35,1.85,z+1.6];look=[side*3.43,1.87,z];}}
  const duration=reduced?0:guided?(selected?0.9:1.65):.45;
  const tl=gsap.timeline({paused:true,onComplete:()=>{steps.current.arrival=false;}});activeTimeline.current=tl;invalidate();tl.to(base,{x:to[0],y:to[1],z:to[2],duration,ease:"power2.inOut"},0).to(aim,{x:look[0],y:look[1],z:look[2],duration,ease:"power2.inOut"},0);
  return()=>{activeTimeline.current=null;tl.kill()};
 },[base,aim,scene,selected,guided,reset,exiting,onExitComplete,invalidate,walking,onWalkComplete,onDoorOpen,onStadiumDoorOpen,orientation,arrivedFrom,ready,camera,lastStep]);
 return null;
}
class Boundary extends Component<{children:ReactNode;fallback:ReactNode;scene:SceneId},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}};componentDidUpdate(previous:Readonly<{scene:SceneId}>){if(this.state.failed&&previous.scene!==this.props.scene)this.setState({failed:false});}render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function Loading({initial=true}:{initial?:boolean}){const {active,progress}=useProgress();return active?<div className={initial?"xi-loading":"xi-room-preparing"} role="status">Preparing stadium <progress max={100} value={progress}/></div>:null;}
function SceneReady({scene,onReady}:{scene:SceneId;onReady:(scene:SceneId)=>void}){

 useEffect(()=>{let cancelled=false,frame=0;const done=()=>{if(!cancelled)frame=requestAnimationFrame(()=>{performance.mark("xi-ready:"+scene);onReady(scene);});};
  done();
  return()=>{cancelled=true;cancelAnimationFrame(frame);};
 },[scene,onReady]);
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
// Static rooms cache their shadow maps, including during camera-only movement.
// The locker remains dynamic for interactive hinges and drawers.
function RoomShadowCache({high,scene,moving,doorOpen,entryDoorOpen,selected,ready}:{high:boolean;scene:SceneId;moving:boolean;doorOpen:boolean;entryDoorOpen:boolean;selected:string|null;ready:boolean}){
 const {gl,invalidate}=useThree();
 useEffect(()=>{gl.shadowMap.autoUpdate=!moving&&scene==="locker";gl.shadowMap.needsUpdate=true;invalidate();return()=>{gl.shadowMap.autoUpdate=true;};},[gl,invalidate,high,scene,moving,doorOpen,entryDoorOpen,selected,ready]);
 return null;
}
export default function SceneStage({scene,selected,onSelect,onFallback,onReady,exiting=false,onExit,onExitComplete,walking=false,onWalkComplete,arrivedFrom=null}:{scene:SceneId;selected:string|null;onSelect:(id:string)=>void;onFallback:()=>void;onReady:(scene:SceneId)=>void;exiting?:boolean;onExit?:()=>void;onExitComplete?:()=>void;walking?:boolean;onWalkComplete?:()=>void;arrivedFrom?:SceneId|null}){
 const quality=useJourney(s=>s.quality),discovered=useJourney(s=>s.discovered);
 const [readyScene,setReadyScene]=useState<SceneId|null>(null),[prepared,setPrepared]=useState<SceneId|null>(null),[warmNext,setWarmNext]=useState<SceneId|null>(null);
 const [openedDoor,setOpenedDoor]=useState<SceneId|null>(null),[closedArrival,setClosedArrival]=useState<SceneId|null>(null),[stadiumDoorOpen,setStadiumDoorOpen]=useState(false);
 const openDoor=useCallback(()=>{setOpenedDoor(scene);playStadiumCue("door",.60);},[scene]);
 const openStadiumDoor=useCallback(()=>{setStadiumDoorOpen(true);playStadiumCue("door",.65);},[]);
 useEffect(()=>{if(!walking&&!exiting){setOpenedDoor(null);setStadiumDoorOpen(false);}},[scene,walking,exiting]);
 useEffect(()=>{setClosedArrival(null);},[scene]);
 useEffect(()=>{if(readyScene!==scene)return;const timer=window.setTimeout(()=>setClosedArrival(scene),2100);return()=>clearTimeout(timer);},[scene,readyScene]);
 const doorOpen=openedDoor===scene&&(walking||exiting),arriving=!!arrivedFrom&&closedArrival!==scene&&!walking&&!exiting;
 const link=connections[scene],previewReady=useRef<SceneId|null>(null),previewRoot=useRef<Group|null>(null);
 const motion=walking||exiting;
 const requestPrepare=motion||warmNext===scene;
 const rooms:SceneId[]=[scene,...(requestPrepare&&link?[link.destination]:[])];
 useEffect(()=>{if(readyScene!==scene||!link)return;const timer=window.setTimeout(()=>setWarmNext(scene),2200);return()=>clearTimeout(timer);},[scene,readyScene,link]);
 const handlePrepared=useCallback((id:SceneId)=>{setPrepared(id);},[]);
 const canWalk=motion&&(!link||(prepared===link.destination&&previewReady.current===link.destination));
 const stageReady=useCallback((id:SceneId)=>{setReadyScene(id);onReady(id);},[onReady]);
 useScenePrefetch(scene,readyScene===scene&&!motion);
 const fallback=<div className="xi-graphics-fallback"><p>3D graphics are unavailable on this device.</p><button onClick={onFallback}>Open real photo view</button></div>;
 return <div className="xi-stage"><Boundary fallback={fallback} scene={scene}><Canvas shadows frameloop="demand" dpr={1} gl={{antialias:true,powerPreference:"high-performance"}} camera={{position:path.bus.start,fov:fov("bus"),near:.05,far:220}} fallback={fallback}>
 {scene==="pitch"&&<MatchLighting high={quality==="ultra"}/>}
 {scene!=="pitch"&&<><color attach="background" args={["#151b20"]}/><RoomLighting scene={scene} high={quality==="ultra"}/>
 <Environment resolution={scene==="bus"?128:quality==="ultra"?256:64} frames={1} environmentIntensity={scene==="bus"?.57:.78}><Lightformer form="rect" position={[0,5,2]} rotation={[Math.PI/2,0,0]} scale={[9,6]} intensity={2.4} color="#f0ede5"/><Lightformer form="rect" position={[-5,2,1]} scale={[3,5]} intensity={1.4} color="#d9e1e7"/><Lightformer form="rect" position={[5,3,-4]} scale={[3,4]} intensity={1.2} color="#eeeae2"/><Lightformer form="rect" position={[0,1.5,-6]} scale={[7,1]} intensity={.9} color="#f4f1e7"/></Environment>
 </>}
 <Suspense fallback={null}>
 {<InteriorMaterials>
 {rooms.map(id=>{
  const preview=id!==scene,transform=preview?link:undefined;
  const select=preview?()=>undefined:onSelect;
  const enter=preview?(scene==="bus"&&id==="entrance"?stadiumDoorOpen:true):arriving,connected=!preview&&!!link,entryConnected=preview||arriving;
  return <Suspense key={id} fallback={null}><group ref={preview?previewRoot:undefined} visible={!preview||prepared===id} position={transform?.position??[0,0,0]} rotation={[0,transform?.rotation??0,0]}>
   {id==="bus"&&<Bus onOpen={()=>select("identity")} exiting={canWalk&&exiting} doorOpen={doorOpen} connected={connected} onExit={onExit}/>}
   {id==="entrance"&&<Entrance onSelect={select} walking={!preview&&doorOpen} arriving={enter} connected={connected} entryConnected={entryConnected}/>}
   {id==="museum"&&<Museum selected={preview?null:selected} discovered={discovered} onSelect={select} walking={!preview&&doorOpen} arriving={enter} connected={connected} entryConnected={entryConnected}/>}
   {id==="locker"&&<LockerRoom selected={preview?null:selected} onSelect={select} walking={!preview&&doorOpen} arriving={enter} connected={connected} entryConnected={entryConnected}/>}
   {id==="tunnel"&&<Tunnel onSelect={select} walking={!preview&&doorOpen} arriving={enter} entryConnected={entryConnected}/>}
   {id==="pitch"&&<PitchVista high={quality==="ultra"} connected={preview}/>}
   {preview?<ConnectedRoomReady id={id} ready={previewReady} root={previewRoot} onPrepared={handlePrepared}/>:<SceneReady scene={scene} onReady={stageReady}/>}
  </group></Suspense>;
 })}
 </InteriorMaterials>}
 <RoomShadowCache high={quality==="ultra"} scene={scene} moving={motion} doorOpen={doorOpen} entryDoorOpen={stadiumDoorOpen} selected={selected} ready={readyScene===scene}/>
 <CameraMotion scene={scene} selected={selected} exiting={canWalk&&exiting} onExitComplete={onExitComplete} walking={canWalk&&walking} onWalkComplete={onWalkComplete} onDoorOpen={openDoor} onStadiumDoorOpen={openStadiumDoor} arrivedFrom={arrivedFrom} ready={readyScene===scene&&(!motion||canWalk)}/>
 </Suspense><AdaptiveDpr high={quality==="ultra"} supersample={scene==="pitch"} coach={scene==="bus"} moving={motion}/></Canvas></Boundary>{motion&&!canWalk?<div className="xi-room-preparing" role="status"><span className="xi-room-preparing-spinner" aria-hidden="true"/>Preparing the next room…</div>:readyScene!==scene?<Loading initial={readyScene===null}/>:null}</div>;
}
