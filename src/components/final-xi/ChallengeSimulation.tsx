"use client";
import {playStadiumCue,matchImpact} from "./stadium-audio";
import {useFrame,useThree} from "@react-three/fiber";
import {RigidBody,BallCollider,CuboidCollider,type RapierRigidBody} from "@react-three/rapier";
import {Line} from "@react-three/drei";
import {useMemo,useRef,useEffect,type MutableRefObject} from "react";
import {Euler,Group,MathUtils,Quaternion,Vector3} from "three";
import {Stadium,Pitch,MatchLighting,MatchPost} from "@/components/game/MatchArena";
import {DetailedFootball,DetailedGoal} from "@/components/game/MatchEquipment";
import {useDetailedAthlete,type ActorRole} from "@/components/game/DetailedAthlete";
import motion from "@/components/game/soccer-pack-motion.json";
import {useExploreCamera} from "./useExploreCamera";
import {canFinish,crossedGoal,shotVelocity,previewFreeKick,freeKickOrigin,type FlightPosition,type ShotSettings} from "./challenge-physics";

import {combineMovement,type TouchMovement} from "./touch-movement";

export type FinalTiming="wait"|"header"|"volley"|"both"|"closed";
export type Mode="freekick"|"breakaway"|"final";
export type Command={id:number;type:"shoot"|"cross";settings:ShotSettings;touchBuffer?:boolean};
export type Result="GOAL"|"SAVED"|"MISSED"|"TACKLED"|"TIMING"|"POST"|"BLOCKED";
type Phase="ready"|"cross"|"runup"|"flight"|"result";
type Clip=typeof motion.kicks[number];
type Defender=FlightPosition & {heading:number;moving:boolean};
type Runtime={
 phase:Phase;player:FlightPosition;heading:number;moving:boolean;defenders:Defender[];
 age:number;kickAge:number;kickIndex:number;keeperX:number;keeperTarget:number;saveAge:number;saveClip:keyof typeof motion.saves;
 impact:{position:FlightPosition;age:number}|null;result:Result|null;resultAge:number;reported:boolean;
 previous:FlightPosition;shot:ShotSettings|null;buffered:{settings:ShotSettings;expires:number}|null;last:number;wallAge:number;goalContact:boolean;keeperContact:boolean;
};
const clamp=MathUtils.clamp;
const ballRadius=.11;
const copy=(p:FlightPosition):FlightPosition=>({x:p.x,y:p.y,z:p.z});
function sampleActor(actor:ReturnType<typeof useDetailedAthlete>,clip:Pick<Clip,"frames"|"fps"|"duration">,time:number,a:Quaternion,b:Quaternion,p:Vector3,rootMotion:boolean){
 const f=clamp(time*clip.fps,0,clip.frames.length-1),i=Math.floor(f),j=Math.min(i+1,clip.frames.length-1),t=f-i,lo=clip.frames[i],hi=clip.frames[j];
 const pelvis=actor.bones.pelvis;pelvis.position.fromArray(lo.p).lerp(p.fromArray(hi.p),t);
 if(!rootMotion){pelvis.position.x=0;pelvis.position.z=0;}
 motion.names.forEach((name,k)=>{actor.bones[name]?.quaternion.copy(a.fromArray(lo.q,k*4).normalize()).slerp(b.fromArray(hi.q,k*4).normalize(),t);});
}
function Athlete({role,index=0,r,mode}:{role:ActorRole;index?:number;r:MutableRefObject<Runtime>;mode:Mode}){
 const actor=useDetailedAthlete(role,role==="player"?7:role==="keeper"?1:index+4);
 const scratch=useMemo(()=>({a:new Quaternion(),b:new Quaternion(),p:new Vector3(),q:new Quaternion(),e:new Euler()}),[]);
 useFrame(({clock})=>{
  const s=r.current, t=clock.elapsedTime, k=motion.kicks[s.kickIndex];
  const twist=(name:string,x:number,y=0,z=0)=>actor.bones[name]?.quaternion.multiply(scratch.q.setFromEuler(scratch.e.set(x,y,z)));
  if(role==="keeper"){
   const clip=motion.saves[s.saveClip];sampleActor(actor,clip,s.saveAge<0?0:s.saveAge,scratch.a,scratch.b,scratch.p,false);
   if(s.saveAge<0){twist("spine",Math.sin(t*2.1)*.018);twist("head",0,Math.sin(t)*.045);}
   return;
  }
  if(role==="defender"){
   const running=mode==="breakaway"&&s.defenders[index]?.moving;
   // A planted, alert standing pose for the wall; moving defenders use an
   // interpolated recorded approach cycle with root translation applied by physics.
   sampleActor(actor,running?motion.kicks[1]:motion.saves.centre,running?(t*1.6+index*.17)%.65:0,scratch.a,scratch.b,scratch.p,false);
   if(!running){twist("spine",Math.sin(t*2+index)*.014);twist("head",0,Math.sin(t*.9+index)*.07);}
   return;
  }
  if(s.result==="GOAL"&&s.resultAge>1.1){
   sampleActor(actor,motion.celebration,Math.min(motion.celebration.duration,s.resultAge-1.1),scratch.a,scratch.b,scratch.p,false);return;
  }
  if(s.kickAge>=0){
   if(s.shot?.technique==="header"){
    sampleActor(actor,motion.saves.centre,0,scratch.a,scratch.b,scratch.p,false);
    const lift=Math.sin(Math.PI*clamp(s.kickAge/.56,0,1));actor.bones.pelvis.position.y+=lift*.30;twist("spine",lift*.31);twist("head",lift*.32);twist("upperL",-.24*lift,0,-.35*lift);twist("upperR",-.24*lift,0,.35*lift);
   }else{
    const time=s.shot?.technique==="volley"?clamp(k.contact-.23+s.kickAge*1.7,0,k.duration):s.kickAge;
    sampleActor(actor,k,time,scratch.a,scratch.b,scratch.p,mode!=="final");
   }
   return;
  }
  const running=mode==="breakaway"&&s.moving;
  sampleActor(actor,running?motion.kicks[1]:mode==="freekick"?k:motion.saves.centre,running?(t*1.65)%.66:0,scratch.a,scratch.b,scratch.p,mode==="freekick");
  if(!running){twist("spine",Math.sin(t*2.1)*.013);twist("head",Math.sin(t)*.009,Math.sin(t*.75)*.035);}
 });
 return <primitive object={actor.model}/>;
}
function GoalColliders({onPost}:{onPost:()=>void}){
 return <RigidBody type="fixed" colliders={false}>
  {[-1,1].map(side=><CuboidCollider key={side} position={[side*3.66,1.22,0]} args={[.055,1.22,.055]} restitution={.65} onCollisionEnter={e=>{if(e.other.rigidBodyObject?.name==="challenge-ball")onPost();}}/>)}
  <CuboidCollider position={[0,2.44,0]} args={[3.72,.055,.055]} restitution={.65} onCollisionEnter={e=>{if(e.other.rigidBodyObject?.name==="challenge-ball")onPost();}}/>
  <CuboidCollider position={[0,1.22,-2.05]} args={[3.66,1.22,.035]} restitution={.15}/>
  {[-1,1].map(side=><CuboidCollider key={"net"+side} position={[side*3.66,1.22,-1.05]} args={[.025,1.22,1.05]} restitution={.12}/>)}
 </RigidBody>;
}
function AimGuide({settings,mode,origin,r}:{settings:ShotSettings;mode:Mode;origin:FlightPosition;r:MutableRefObject<Runtime>}){
 const marker=useRef<Group>(null),line=useRef<Group>(null);
 const preview=useMemo(()=>previewFreeKick(origin,settings),[origin,settings]);
 const points=preview.points,goal=preview.goal,tint=preview.onTarget&&!preview.wallRisk?"#a4ffdd":"#ffcf78";
 useFrame(()=>{if(marker.current)marker.current.visible=(r.current.phase==="ready"||r.current.phase==="cross")&&(mode!=="freekick"||!!goal);if(line.current)line.current.visible=r.current.phase==="ready"&&mode==="freekick";});
 return <><group ref={marker} position={mode==="freekick"&&goal?[goal.x,goal.y,.19]:[settings.aim,1.25,.16]} renderOrder={90}>
 <mesh renderOrder={90}><ringGeometry args={[.23,.37,48]}/><meshBasicMaterial color="#08131c" depthTest={false} depthWrite={false} toneMapped={false}/></mesh>
 <mesh renderOrder={91}><ringGeometry args={[.26,.32,48]}/><meshBasicMaterial color={mode==="freekick"?tint:"#f5d58a"} depthTest={false} depthWrite={false} toneMapped={false}/></mesh>
 {[[.39,0,.13,.044],[-.39,0,.13,.044],[0,.39,.044,.13],[0,-.39,.044,.13]].map(([x,y,w,h],i)=><mesh key={i} position={[x,y,0]} renderOrder={92}><planeGeometry args={[w,h]}/><meshBasicMaterial color="#f2f8e9" depthTest={false} depthWrite={false} toneMapped={false}/></mesh>)}
 <mesh renderOrder={92}><circleGeometry args={[.05,24]}/><meshBasicMaterial color="#ffffff" depthTest={false} depthWrite={false} toneMapped={false}/></mesh></group>
 <group ref={line}>{points.length>1&&<><Line points={points} color="#0b1720" lineWidth={7} depthTest={false} depthWrite={false} renderOrder={85} toneMapped={false}/><Line points={points} color={tint} lineWidth={3.6} dashed dashSize={.42} gapSize={.18} depthTest={false} depthWrite={false} renderOrder={86} toneMapped={false}/></>}</group></>;
}
export default function ChallengeSimulation({mode,command,settings,onResult,onNotice,onTiming,keys,touch,attempt,high}:{mode:Mode;command:Command|null;settings:ShotSettings;onResult:(r:Result)=>void;onNotice:(message:string)=>void;onTiming:(timing:FinalTiming)=>void;keys:MutableRefObject<Set<string>>;touch:MutableRefObject<TouchMovement>;attempt:number;high:boolean}){
 const startZ=mode==="freekick"?freeKickOrigin(attempt).z:mode==="breakaway"?25:10;
 const startX=mode==="freekick"?freeKickOrigin(attempt).x:0;
 const origin=useMemo(()=>({x:startX,y:ballRadius,z:startZ}),[startX,startZ]);
 const initialPlayer=useMemo(()=>({x:startX,y:0,z:mode==="freekick"?startZ:startZ+.65}),[startX,startZ,mode]);
 const ball=useRef<RapierRigidBody>(null),keeper=useRef<RapierRigidBody>(null),player=useRef<Group>(null),defenders=useRef<(RapierRigidBody|null)[]>([]),defenderGroups=useRef<(Group|null)[]>([]),wall=useRef<(RapierRigidBody|null)[]>([]);
 const r=useRef<Runtime>({phase:"ready",player:copy(initialPlayer),heading:Math.PI,moving:false,defenders:[{x:-2,y:0,z:19,heading:0,moving:false},{x:2,y:0,z:15,heading:0,moving:false},{x:0,y:0,z:11,heading:0,moving:false}],age:0,kickAge:-1,kickIndex:attempt%motion.kicks.length,keeperX:0,keeperTarget:0,saveAge:-1,saveClip:"centre",impact:null,result:null,resultAge:0,reported:false,previous:copy(origin),shot:null,buffered:null,last:0,wallAge:-1,goalContact:false,keeperContact:false});
 const impact=useRef<{position:FlightPosition;age:number}|null>(null);
 const cam=useMemo(()=>({position:new Vector3(),look:new Vector3(),target:new Vector3()}),[]);
 const reduced=useRef(false);
 useEffect(()=>{reduced.current=window.matchMedia("(prefers-reduced-motion: reduce)").matches;},[]);
 const {size}=useThree(),portrait=size.width/Math.max(1,size.height)<1.12;
 const timing=useRef<FinalTiming>("closed");
 const {apply}=useExploreCamera(mode==="freekick"?38:portrait?60:43,true);
 useFrame(({camera},delta)=>{
  const b=ball.current;if(!b)return;const s=r.current,dt=Math.min(delta,.08);
  const finish=(out:Result)=>{if(s.phase==="result")return;matchImpact(out);s.phase="result";s.buffered=null;s.result=out;s.resultAge=0;s.moving=false;if(out==="GOAL"){s.impact={position:copy(b.translation()),age:0};impact.current=s.impact;}if(out==="SAVED")b.setLinvel({x:s.keeperX>.1?1.5:-1.5,y:1.1,z:4},true);};
  const launch=()=>{
   if(!s.shot)return; playStadiumCue("kick",.82);const current=b.translation(),v=shotVelocity(current,s.shot);
   s.phase="flight";s.age=0;s.previous=copy(current);s.keeperContact=false;s.goalContact=false;
   // Commit keeper to a read (occasionally wrong); progressively reduce delay.
   const flightTime=current.z/Math.max(1,-v.z),prediction=current.x+v.x*flightTime+s.shot.curve*1.25*flightTime*flightTime;
   const guess=(attempt%3===0?-.27:attempt%3===1?.34:-.08);
   s.keeperTarget=clamp(prediction+guess*(attempt<2?2.7:1.5),-2.8,2.8);
   const side=s.keeperTarget-s.keeperX,low=current.y+v.y*flightTime-4.905*flightTime*flightTime<.85;
   s.saveClip=Math.abs(side)<.5?"centre":low?(side<0?"lowLeft":"lowRight"):(side<0?"left":"right");s.saveAge=-1;
   b.setLinvel(v,true);b.setAngvel({x:-v.z/ballRadius*.28,y:s.shot.curve*7,z:-2},true);
  };
  const takeShot=(shot:ShotSettings,current:FlightPosition)=>{
   s.buffered=null;s.shot={...shot};s.kickAge=0;s.moving=false;
   if(mode==="final"){s.heading=Math.PI;launch();}
   else{s.player={x:current.x,y:0,z:current.z};s.heading=Math.PI;s.phase="runup";b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true);}
  };
  if(command&&command.id!==s.last){
   s.last=command.id;
   if(command.type==="cross"&&mode==="final"&&s.phase==="ready"){playStadiumCue("kick",.45,1.12);s.phase="cross";s.age=0;b.setTranslation({x:-8,y:1.65,z:10},true);b.setLinvel({x:8.6,y:4.1,z:-.25},true);b.setAngvel({x:1,y:3,z:8},true);}
   else if(command.type==="shoot"&&(s.phase==="ready"||s.phase==="cross")){
    const current=b.translation();
    if(!canFinish(mode,current,s.player,command.settings.technique)){
     // A slightly early touch can be buffered; contact must still be physically reachable.
     if(mode==="final"&&s.phase==="cross"&&command.touchBuffer)s.buffered={settings:command.settings,expires:s.age+.20};
     else if(mode==="final")finish("TIMING");
     else onNotice("Dribble beyond the gold shooting line before shooting.");
    }else takeShot(command.settings,current);
   }
  }
  if(s.kickAge>=0)s.kickAge+=dt;
  if(s.phase==="runup"&&s.kickAge>=motion.kicks[s.kickIndex].contact)launch();
  if(mode==="breakaway"&&s.phase==="ready"){
   const {x:dx,z:dz,sprint}=combineMovement(keys.current,touch.current);
   const pace=sprint?6.9:5.35;s.moving=Math.hypot(dx,dz)>.001;
   if(s.moving){const want=Math.atan2(dx,dz);s.heading+=Math.atan2(Math.sin(want-s.heading),Math.cos(want-s.heading))*(1-Math.exp(-dt*12));}
   s.player.x=clamp(s.player.x+dx*pace*dt,-12,12);s.player.z=clamp(s.player.z+dz*pace*dt,6,29);
   b.setTranslation({x:s.player.x+Math.sin(s.heading)*.62,y:.12,z:s.player.z+Math.cos(s.heading)*.62},true);
   b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:s.moving?dz*pace/ballRadius*.35:0,y:0,z:s.moving?-dx*pace/ballRadius*.35:0},true);
   s.defenders.forEach((d,i)=>{
    const x=s.player.x-d.x,z=s.player.z-d.z,dist=Math.hypot(x,z);d.moving=dist<6&&dist>.7;
    if(d.moving){d.heading=Math.atan2(x,z);d.x+=x/Math.max(.01,dist)*2.15*dt;d.z+=z/Math.max(.01,dist)*2.15*dt;}
    defenders.current[i]?.setNextKinematicTranslation({x:d.x,y:.88,z:d.z});if(defenderGroups.current[i])defenderGroups.current[i]!.rotation.y=d.heading;if(dist<.68)finish("TACKLED");
   });
  }
  if(s.phase==="cross"){
   s.age+=dt;const p=b.translation(),queued=s.buffered;
   if(s.age>2.7||p.x>7)finish("TIMING");
   else if(queued){
    if(s.age<=queued.expires&&canFinish(mode,p,s.player,queued.settings.technique))takeShot(queued.settings,p);
    else if(s.age>=queued.expires)finish("TIMING");
   }
  }
  if(mode==="final"){
   let next:FinalTiming="closed";
   if(s.phase==="cross"){
    const p=b.translation(),header=canFinish(mode,p,s.player,"header"),volley=canFinish(mode,p,s.player,"volley");
    next=header&&volley?"both":header?"header":volley?"volley":"wait";
   }
   if(next!==timing.current){timing.current=next;onTiming(next);}
  }
  if(s.phase==="flight"){
   s.age+=dt;const p=b.translation(),v=b.linvel(),curve=s.shot?.curve??0;
   b.applyImpulse({x:curve*b.mass()*dt*2.5,y:0,z:0},true);
   if(mode==="freekick"&&p.z<startZ-6.8&&s.wallAge<0)s.wallAge=0;
   const cross=crossedGoal(s.previous,p);
   if(s.keeperContact&&p.z>-.12)finish("SAVED");
   else if(cross!==null)finish(cross?"GOAL":"MISSED");
   else if(s.goalContact&&Math.abs(v.z)<5)finish("POST");
   else if(s.age>4.5||Math.abs(p.x)>22||p.z>startZ+3||s.age>.4&&Math.abs(v.z)<.9&&p.z>1.5)finish(mode==="freekick"&&p.z>startZ-12?"BLOCKED":"MISSED");
   s.previous=copy(p);
  }
  if(s.wallAge>=0){s.wallAge+=dt;const y=.25*Math.sin(Math.PI*clamp(s.wallAge/.62,0,1));wall.current.forEach((body,i)=>body?.setNextKinematicTranslation({x:-1.05+i*.68,y:y,z:startZ-9.15}));}
  if(s.phase==="flight"&&s.age>Math.max(.1,.27-attempt*.025)){s.saveAge=Math.max(0,s.saveAge)+dt;s.keeperX=MathUtils.damp(s.keeperX,s.keeperTarget,3.0+Math.min(2,attempt*.22),dt);}
  else if(s.phase==="ready"||s.phase==="cross"||s.phase==="runup")s.keeperX=MathUtils.damp(s.keeperX,Math.sin(performance.now()*.0016)*.38,2,dt);
  if(s.phase==="result"){s.resultAge+=dt;if(s.impact)s.impact.age=s.resultAge;if(s.saveAge>=0)s.saveAge+=dt;if(!s.reported&&s.resultAge>.38&&s.result){s.reported=true;onResult(s.result);}}
  const dive=Math.abs(s.keeperTarget)>.65&&s.saveAge>=0,keeperY=dive?.78+.21*Math.sin(Math.PI*clamp(s.saveAge/.8,0,1)):.88;
  keeper.current?.setNextKinematicTranslation({x:s.keeperX,y:keeperY,z:.65});
  if(player.current){player.current.position.set(s.player.x,0,s.player.z);player.current.rotation.y=s.heading;}
  // Cinematic over-the-shoulder framing, then a smooth tracking camera down the ball's flight.
  const bpos=b.translation(),pz=s.player.z,px=s.player.x;
  if(mode==="freekick"){cam.position.set(startX+(startX>0?2.0:-2.0),3.5,startZ+7.2);cam.target.set(0,.85,startZ*.42);}
  else if(mode==="breakaway"){cam.position.set(px+(portrait?.35:1.1),portrait?3.4:2.65,pz+(portrait?7.8:5.6));cam.target.set(px*.68,1.05,Math.max(0,pz-6.5));}
  else{cam.position.set(portrait?.65:2.15,portrait?3.2:2.15,portrait?19.5:15.5);cam.target.set(s.phase==="cross"?clamp(bpos.x*(portrait?.32:.23),-2.2,2.2):0,portrait?1.5:1.22,portrait?7.2:6.2);}
  if(!reduced.current&&(s.phase==="flight"||s.phase==="result")&&(!s.result||s.resultAge<1.2)){
   const follow=clamp(s.age*.95,0,.95);cam.position.lerp(cam.look.set(clamp(bpos.x*.24,-1.2,1.2)+1.6,1.93,Math.max(7,bpos.z+4.6)),follow);
   cam.target.lerp(cam.look.set(clamp(bpos.x*.5,-2.5,2.5),clamp(bpos.y,.95,1.8),Math.max(0,bpos.z-3.3)),follow);
  }else if(!reduced.current&&s.result==="GOAL"&&s.resultAge>=1.2){cam.position.set(px+6.2,3.15,pz-7.1);cam.target.set(px*.85,1.05,pz-1.7);}
  camera.position.lerp(cam.position,1-Math.exp(-dt*(reduced.current?8:4.8)));cam.look.copy(cam.target);camera.lookAt(cam.look);apply(dt);
 },-3);
 return <>
  <RigidBody type="fixed" colliders={false}><CuboidCollider position={[0,-.12,20]} args={[38,.12,50]} friction={.82}/></RigidBody>
  <DetailedGoal impact={impact}/><GoalColliders onPost={()=>{r.current.goalContact=true;}}/>
  <RigidBody ref={ball} name="challenge-ball" position={[origin.x,origin.y,origin.z]} colliders={false} ccd linearDamping={.035} angularDamping={.16}><BallCollider args={[ballRadius]} restitution={.43} friction={.55} density={72}/><DetailedFootball/></RigidBody>
  <RigidBody ref={keeper} type="kinematicPosition" position={[0,.88,.65]} colliders={false} onCollisionEnter={event=>{if(event.other.rigidBodyObject?.name==="challenge-ball"&&r.current.phase==="flight")r.current.keeperContact=true;}}>
   <CuboidCollider args={[.48,.84,.22]} restitution={.28}/><group position={[0,-.88,0]}><Athlete role="keeper" r={r} mode={mode}/></group>
  </RigidBody>
  <group ref={player} position={[initialPlayer.x,0,initialPlayer.z]} rotation={[0,Math.PI,0]}><Athlete role="player" r={r} mode={mode}/></group>
  {mode==="freekick"&&Array.from({length:4},(_,i)=><RigidBody key={i} ref={body=>{wall.current[i]=body;}} type="kinematicPosition" position={[-1.05+i*.68,0,startZ-9.15]} colliders={false}><CuboidCollider position={[0,.91,0]} args={[.30,.91,.22]} restitution={.23}/><Athlete role="defender" index={i} r={r} mode={mode}/></RigidBody>)}
  {mode==="breakaway"&&r.current.defenders.map((p,i)=><RigidBody key={i} ref={body=>{defenders.current[i]=body;}} type="kinematicPosition" position={[p.x,.88,p.z]} colliders={false}><CuboidCollider args={[.34,.88,.25]}/><group ref={g=>{defenderGroups.current[i]=g;}} position={[0,-.88,0]}><Athlete role="defender" index={i} r={r} mode={mode}/></group></RigidBody>)}
  {mode==="breakaway"&&<Line points={[[-11.5,.018,13],[11.5,.018,13]]} color="#d6b66d" transparent opacity={.85} dashed dashSize={.25} gapSize={.17} lineWidth={2}/>}
  <AimGuide settings={settings} mode={mode} origin={origin} r={r}/>
  <MatchLighting high={high} wide/><Stadium/><Pitch high={high} extended/><MatchPost high={high}/>
 </>;
}
