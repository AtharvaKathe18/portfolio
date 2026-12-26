"use client";
import {Canvas} from "@react-three/fiber";
import {Physics} from "@react-three/rapier";
import {Suspense,useRef,useState,useEffect,useCallback,Component,type ReactNode} from "react";
import {ArrowRight,Goal,RotateCcw,Target,Footprints,Wind,MoveUp,ChevronUp,ChevronDown,ChevronLeft,ChevronRight} from "lucide-react";
import AdaptiveDpr from "./AdaptiveDpr";
import ChallengeSimulation,{type Mode,type Command,type Result} from "./ChallengeSimulation";
import {useJourney} from "./store";
import {milestones} from "./content";
import type {ShotSettings} from "./challenge-physics";
import FreeKickAim from "./FreeKickAim";
import MatchResultDialog from "@/components/game/MatchResultDialog";
const descriptions:Record<Result,{title:string;message:string}>={
 GOAL:{title:"GOAL!",message:"A precise finish. One step closer to completing the challenge."},
 SAVED:{title:"SAVED",message:"The goalkeeper kept it out. Try a different corner, power or trajectory."},
 MISSED:{title:"OFF TARGET",message:"Adjust the aim and shot elevation, then take another attempt."},
 POST:{title:"OFF THE POST",message:"Close! Adjust your aim slightly inward and try again."},
 BLOCKED:{title:"WALL BLOCKED",message:"Lift or curve the ball around the defensive wall."},
 TACKLED:{title:"TACKLED",message:"Change direction or sprint away from defenders before finishing."},
 TIMING:{title:"MISSED TIMING",message:"Watch the moving ball: header when it is high, volley when it drops near your player."}
};
const defaultSettings=(mode:Mode):ShotSettings=>({aim:2.6,power:mode==="freekick"?36:76,elevation:mode==="freekick"?20:mode==="final"?6:12,curve:0});
function Ready({onReady}:{onReady:()=>void}){useEffect(()=>{const id=requestAnimationFrame(()=>onReady());return()=>cancelAnimationFrame(id);},[onReady]);return null;}
class GraphicsBoundary extends Component<{children:ReactNode;onBack:()=>void},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div className="xi-graphics-fallback"><p>The match graphics could not load.</p><button onClick={this.props.onBack}>Return to challenge selection</button></div>:this.props.children;}
}
export default function ChallengeMatch({mode,onComplete,onContinue,onMenu,onGraphicsReady,cameraControls}:{mode:Mode;onComplete:()=>void;onContinue:()=>void;onMenu:()=>void;onGraphicsReady?:()=>void;cameraControls?:ReactNode}){
 const high=useJourney(s=>s.quality)==="ultra",keys=useRef(new Set<string>()),serial=useRef(0),pending=useRef(false);
 const [settings,setSettings]=useState<ShotSettings>(()=>defaultSettings(mode));
 const [command,setCommand]=useState<Command|null>(null),[attempt,setAttempt]=useState(0),[goals,setGoals]=useState(0),[result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false),[cross,setCross]=useState(false),[loaded,setLoaded]=useState(false),[notice,setNotice]=useState("");
 const target=mode==="freekick"?2:1,complete=goals>=target,challenge=milestones.find(m=>m.id===mode)!;
 const matchReady=useCallback(()=>{setLoaded(true);onGraphicsReady?.();},[onGraphicsReady]);
 const issue=useCallback((type:Command["type"],technique?:"volley"|"header")=>setCommand({type,id:++serial.current,settings:{...settings,technique}}),[settings]);
 const shoot=useCallback((technique?:"volley"|"header")=>{
  if(!loaded||result||busy||pending.current||complete||mode==="final"&&!cross)return;
  pending.current=true;setNotice("");setBusy(true);issue("shoot",technique);
 },[issue,busy,result,mode,cross,loaded,complete]);
 const callCross=()=>{if(!loaded||busy||cross||result)return;issue("cross");setCross(true);setNotice("");};
 const onResult=useCallback((value:Result)=>{pending.current=false;setResult(value);setBusy(false);keys.current.clear();if(value==="GOAL")setGoals(g=>g+1);},[]);
 const onNotice=useCallback((message:string)=>{pending.current=false;setBusy(false);setNotice(message);},[]);
 useEffect(()=>{if(complete)onComplete();},[complete,onComplete]);
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target instanceof HTMLElement&&e.target.closest("input,button,a,dialog"))return;
   if(result||complete)return;
   if(mode==="freekick"&&!busy&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();setSettings(s=>({...s,aim:Math.round(Math.max(-3.3,Math.min(3.3,s.aim+(e.key==="ArrowRight"?.15:e.key==="ArrowLeft"?-.15:0)))*10)/10,elevation:Math.max(5,Math.min(32,s.elevation+(e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:0)))}));return;}
   keys.current.add(e.key.toLowerCase());if(e.code==="Space"){e.preventDefault();shoot(mode==="final"?"volley":undefined);}if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();
  };
  const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());const clear=()=>keys.current.clear();
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",clear);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",clear);}
 },[shoot,mode,result,complete,busy]);
 const next=()=>{setCommand(null);setAttempt(a=>a+1);setResult(null);setCross(false);setBusy(false);setNotice("");pending.current=false;keys.current.clear();};
 const help=mode==="breakaway"?"WASD / arrows to dribble · Shift to sprint · Shoot after the gold line":mode==="final"?"Call the cross · Header when high · Volley when low":"Choose a goal zone or adjust the sliders. Shoot over or around the wall.";
 const inputDefs=[{key:"aim",label:"Aim",min:-3.3,max:3.3,step:.1,unit:"m",Icon:Target},{key:"power",label:"Power",min:25,max:100,step:1,unit:"%",Icon:Goal},{key:"elevation",label:"Elevation",min:5,max:32,step:1,unit:"°",Icon:MoveUp},{key:"curve",label:"Curve",min:-3,max:3,step:.1,unit:"",Icon:Wind}] as const;
 const nextName=mode==="freekick"?"Continue to Breakaway":mode==="breakaway"?"Continue to The Final Moment":"Finish the journey";
 return <section className={`xi-challenge ${mode==="freekick"?"xi-free-kick":""}`} aria-label={challenge.name}>
 <div className="xi-challenge-field"><GraphicsBoundary onBack={onMenu}><Canvas shadows dpr={high?[1,2]:[1,1.25]} camera={{position:mode==="freekick"?[4.2,2.18,24.65]:mode==="breakaway"?[1.1,2.65,31.25]:[2.15,2.15,15.5],fov:43,near:.06,far:190}} gl={{antialias:!high,powerPreference:"high-performance"}}><Suspense fallback={null}><Physics gravity={[0,-9.81,0]} timeStep={1/60}><ChallengeSimulation key={attempt} mode={mode} attempt={attempt} command={command} settings={settings} keys={keys} onResult={onResult} onNotice={onNotice} high={high}/></Physics><Ready onReady={matchReady}/></Suspense><AdaptiveDpr high={high}/></Canvas></GraphicsBoundary></div>
 <div className="xi-challenge-status"><span className="xi-match-name">{challenge.name}</span><strong>{goals}<span> / {target}</span> goals</strong><div className="xi-score-dots">{Array.from({length:target},(_,i)=><i key={i} className={i<goals?"scored":""}/>)}</div><small>Attempt {attempt+1}</small></div>
 <div className="xi-challenge-instructions" aria-live="polite"><strong>{!loaded?"Preparing match…":busy?"IN PLAY":notice||help}</strong></div>
 {mode==="breakaway"&&!result&&<div className="xi-dribble-pad" aria-label="Movement controls">
 {[["w",ChevronUp,"Forward"],["a",ChevronLeft,"Left"],["s",ChevronDown,"Back"],["d",ChevronRight,"Right"]].map(([key,Icon,label])=>{const Direction=Icon as typeof ChevronUp;return <button key={String(key)} aria-label={String(label)} disabled={busy} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(String(key));}} onPointerUp={()=>keys.current.delete(String(key))} onPointerCancel={()=>keys.current.delete(String(key))} onLostPointerCapture={()=>keys.current.delete(String(key))}><Direction size={23}/></button>})}<Footprints size={15}/></div>}
 {mode==="freekick"&&<aside className="xi-free-kick-side"><FreeKickAim attempt={attempt} settings={settings} disabled={busy||!!result||!loaded} onChange={setSettings}/>{cameraControls}<button className="xi-aim-back" onClick={onMenu}><ChevronLeft size={16}/> Challenge selection</button></aside>}
 <div className="xi-shot-controls">
  <div className="xi-shot-sliders">{inputDefs.map(({key,label,min,max,step,unit,Icon})=><label key={key}><span><Icon size={15}/>{label}<b>{settings[key]}{unit}</b></span><input aria-label={label} type="range" min={min} max={max} step={step} value={settings[key]} disabled={busy||!!result||!loaded} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}</div>
  <div className="xi-kick-actions">
   {result?<button className="xi-kick-primary" onClick={complete?onContinue:next}>{complete?nextName:"Next attempt"} <ArrowRight size={19}/></button>:mode==="final"&&!cross?<button className="xi-kick-primary" disabled={!loaded||busy} onClick={callCross}><Wind size={19}/> CALL CROSS</button>:mode==="final"?<><button className="xi-kick-secondary" disabled={busy||!loaded} onClick={()=>shoot("header")}>HEADER</button><button className="xi-kick-primary" disabled={busy||!loaded} onClick={()=>shoot("volley")}>VOLLEY <Goal size={19}/></button></>:<button className="xi-kick-primary" disabled={busy||!loaded} onClick={()=>shoot()}><Goal size={21}/>{busy?"IN PLAY":"SHOOT"}</button>}
   {!busy&&!result&&<button className="xi-kick-secondary xi-restart" onClick={next} disabled={!loaded}><RotateCcw size={16}/> Restart</button>}
  </div>
 </div>
 {result&&<MatchResultDialog key={attempt} title={complete?challenge.name+" complete":descriptions[result].title} description={complete?mode==="final"?"All four football milestones are complete. Your journey is finished.":"Challenge completed. Your next football milestone is unlocked.":descriptions[result].message} success={result==="GOAL"} complete={complete} score={`${goals}/${target} goals`} primaryLabel={complete?nextName:"Next attempt"} onPrimary={complete?onContinue:next} onMenu={onMenu}/>}
 </section>;
}
