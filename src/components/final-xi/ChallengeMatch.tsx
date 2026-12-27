"use client";
import {Canvas} from "@react-three/fiber";
import {Physics} from "@react-three/rapier";
import {Suspense,useRef,useState,useEffect,useCallback,Component,type ReactNode} from "react";
import {ArrowRight,Goal,RotateCcw,Target,Wind,MoveUp,ChevronLeft} from "lucide-react";
import AdaptiveDpr from "./AdaptiveDpr";
import ChallengeSimulation,{type Mode,type Command,type Result,type FinalTiming} from "./ChallengeSimulation";
import {useJourney} from "./store";
import {portfolioRewardIds,type PortfolioRewardId} from "./portfolio-rewards";
import {milestones} from "./content";
import type {ShotSettings} from "./challenge-physics";
import FreeKickAim from "./FreeKickAim";
import {matchKeyboard,markMatchPointer,clearMatchPointer} from "@/components/game/keyboard-controls";
import TouchJoystick from "./TouchJoystick";
import {neutralTouch} from "./touch-movement";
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
 const high=useJourney(s=>s.quality)==="ultra",keys=useRef(new Set<string>()),touch=useRef(neutralTouch()),serial=useRef(0),pending=useRef(false),matchRoot=useRef<HTMLElement>(null),reported=useRef(false);
 const earnedRewards=useJourney(s=>s.earnedRewards),recordGoal=useJourney(s=>s.recordGoal);
 const [goalReward,setGoalReward]=useState<PortfolioRewardId|null>(null);
 const [timing,setTiming]=useState<FinalTiming>("closed");
 const [settings,setSettings]=useState<ShotSettings>(()=>defaultSettings(mode));
 const [command,setCommand]=useState<Command|null>(null),[attempt,setAttempt]=useState(0),[goals,setGoals]=useState(0),[result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false),[cross,setCross]=useState(false),[loaded,setLoaded]=useState(false),[notice,setNotice]=useState("");
 const target=mode==="freekick"?2:1,complete=goals>=target,challenge=milestones.find(m=>m.id===mode)!;
 const matchReady=useCallback(()=>{setLoaded(true);onGraphicsReady?.();},[onGraphicsReady]);
 const issue=useCallback((type:Command["type"],technique?:"volley"|"header",touchBuffer=false)=>setCommand({type,id:++serial.current,settings:{...settings,technique},touchBuffer}),[settings]);
 const shoot=useCallback((technique?:"volley"|"header",touchBuffer=false)=>{
  if(!loaded||result||busy||pending.current||complete||mode==="final"&&!cross)return;
  pending.current=true;setNotice("");setBusy(true);issue("shoot",technique,touchBuffer);
 },[issue,busy,result,mode,cross,loaded,complete]);
 const callCross=useCallback(()=>{if(!loaded||busy||cross||result||complete)return;issue("cross");setCross(true);setTiming("wait");setNotice("");},[loaded,busy,cross,result,complete,issue]);
 const onResult=useCallback((value:Result)=>{if(reported.current)return;reported.current=true;setGoalReward(value==="GOAL"?recordGoal():null);pending.current=false;setResult(value);setBusy(false);keys.current.clear();touch.current=neutralTouch();setTiming("closed");if(value==="GOAL")setGoals(g=>g+1);},[recordGoal]);
 const onNotice=useCallback((message:string)=>{pending.current=false;setBusy(false);setNotice(message);},[]);
 useEffect(()=>{if(complete)onComplete();},[complete,onComplete]);
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{
   if(result||complete)return;
   const input=matchKeyboard(e,matchRoot.current);if(!input)return;
   if(input.shoot){e.preventDefault();if(mode==="final"&&!cross)callCross();else shoot(mode==="final"?"volley":undefined);return;}
   if(mode==="final"&&input.letters&&!input.repeat&&(input.key==="c"||input.key==="h")){e.preventDefault();if(input.key==="c")callCross();else shoot("header");return;}
   if(mode==="freekick"&&!busy&&input.movement&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();setSettings(s=>({...s,aim:Math.round(Math.max(-3.3,Math.min(3.3,s.aim+(e.key==="ArrowRight"?.15:e.key==="ArrowLeft"?-.15:0)))*10)/10,elevation:Math.max(5,Math.min(32,s.elevation+(e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:0)))}));return;}
   if(mode==="breakaway"&&((input.movement&&["arrowup","arrowdown","arrowleft","arrowright"].includes(input.key))||(input.letters&&["w","a","s","d","shift"].includes(input.key)))){keys.current.add(input.key);e.preventDefault();}
  };
  const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());const clear=()=>keys.current.clear();
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",clear);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",clear);}
 },[shoot,mode,result,complete,busy,cross,callCross]);
 const next=()=>{reported.current=false;setGoalReward(null);setCommand(null);setAttempt(a=>a+1);setResult(null);setCross(false);setBusy(false);setNotice("");setTiming("closed");pending.current=false;keys.current.clear();touch.current=neutralTouch();};
 const help=mode==="breakaway"?"WASD / arrows · Shift to sprint · Space / F to shoot after the gold line":mode==="final"?"C or Space to cross · H to head · Space / F to volley":"Choose a goal zone or adjust the sliders · Space / F to shoot";
 const inputDefs=[{key:"aim",label:"Aim",min:-3.3,max:3.3,step:.1,unit:"m",Icon:Target},{key:"power",label:"Power",min:25,max:100,step:1,unit:"%",Icon:Goal},{key:"elevation",label:"Elevation",min:5,max:32,step:1,unit:"°",Icon:MoveUp},{key:"curve",label:"Curve",min:-3,max:3,step:.1,unit:"",Icon:Wind}] as const;
 const nextName=mode==="freekick"?"Continue to Breakaway":mode==="breakaway"?"Continue to The Final Moment":"Finish the journey";
 return <section ref={matchRoot} onPointerDownCapture={e=>markMatchPointer(e.target)} onBlurCapture={e=>clearMatchPointer(e.target)} className={`xi-challenge ${mode==="freekick"?"xi-free-kick":`xi-touch-match xi-mode-${mode}`}`} aria-label={challenge.name}>
 <div className="xi-challenge-field"><GraphicsBoundary onBack={onMenu}><Canvas shadows dpr={high?[1,2]:[1,1.25]} camera={{position:mode==="freekick"?[4.2,2.18,24.65]:mode==="breakaway"?[1.1,2.65,31.25]:[2.15,2.15,15.5],fov:43,near:.06,far:190}} gl={{antialias:!high,powerPreference:"high-performance"}}><Suspense fallback={null}><Physics gravity={[0,-9.81,0]} timeStep={1/60}><ChallengeSimulation key={attempt} mode={mode} attempt={attempt} command={command} settings={settings} keys={keys} touch={touch} onResult={onResult} onNotice={onNotice} onTiming={setTiming} high={high}/></Physics><Ready onReady={matchReady}/></Suspense><AdaptiveDpr high={high}/></Canvas></GraphicsBoundary>{mode==="breakaway"&&!result&&<TouchJoystick key={attempt} movement={touch} disabled={busy||!loaded||complete}/>}</div>
 <div className="xi-challenge-status"><span className="xi-match-name">{challenge.name}</span><strong>{goals}<span> / {target}</span> goals</strong><div className="xi-score-dots">{Array.from({length:target},(_,i)=><i key={i} className={i<goals?"scored":""}/>)}</div><small>Attempt {attempt+1}</small></div>
 <div className="xi-challenge-instructions" aria-live="polite"><strong>{!loaded?"Preparing match…":busy?"IN PLAY":notice||help}</strong></div>
 {mode==="freekick"&&<aside className="xi-free-kick-side"><FreeKickAim attempt={attempt} settings={settings} disabled={busy||!!result||!loaded} onChange={setSettings}/>{cameraControls}<button className="xi-aim-back" onClick={onMenu}><ChevronLeft size={16}/> Challenge selection</button></aside>}
 <div className="xi-shot-controls">
  {mode==="final"&&<div className={`xi-finish-timing ${!result&&!busy&&(timing==="header"||timing==="volley"||timing==="both")?"is-ready":""}`}><span className="xi-timing-dot"/><strong>{!loaded?"Loading match":result?"Attempt finished":busy?"Shot in play":!cross?"Call for the cross":timing==="header"?"HEADER NOW":timing==="volley"?"VOLLEY NOW":timing==="both"?"FINISH NOW":"Watch the ball"}</strong><small>{!cross?"Then time your finish":busy||result?"":timing==="wait"?"Wait until the ball reaches you":timing==="closed"?"Watch the ball": "Tap the highlighted finish"}</small></div>}
  {mode==="breakaway"&&<p className="xi-touch-help">{notice||"Drag the stick to dribble. Reach the gold line, then shoot."}</p>}
  <div className="xi-shot-sliders" data-match-aim>{inputDefs.map(({key,label,min,max,step,unit,Icon})=><label key={key}><span><Icon size={15}/>{label}<b>{settings[key]}{unit}</b></span><input aria-label={label} type="range" min={min} max={max} step={step} value={settings[key]} disabled={busy||!!result||!loaded} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}</div>
  <div className="xi-kick-actions" data-match-action>
   {result?<button className="xi-kick-primary" onClick={complete?onContinue:next}>{complete?nextName:"Next attempt"} <ArrowRight size={19}/></button>:mode==="final"&&!cross?<button className="xi-kick-primary" disabled={!loaded||busy} onClick={callCross} aria-keyshortcuts="C Space F"><Wind size={19}/> CALL CROSS <kbd>C</kbd></button>:mode==="final"?<><button className={`xi-kick-secondary ${timing==="header"||timing==="both"?"xi-finish-ready":""}`} disabled={busy||!loaded} onClick={e=>shoot("header",e.nativeEvent instanceof PointerEvent&&e.nativeEvent.pointerType==="touch")} aria-keyshortcuts="H">HEADER <kbd>H</kbd></button><button className={`xi-kick-primary ${timing==="volley"||timing==="both"?"xi-finish-ready":""}`} disabled={busy||!loaded} onClick={e=>shoot("volley",e.nativeEvent instanceof PointerEvent&&e.nativeEvent.pointerType==="touch")} aria-keyshortcuts="Space F">VOLLEY <kbd>Space / F</kbd></button></>:<button className="xi-kick-primary" disabled={busy||!loaded} onClick={()=>shoot()} aria-keyshortcuts="Space F"><Goal size={19}/>{busy?"IN PLAY":<>SHOOT <kbd>Space / F</kbd></>}</button>}
   {!busy&&!result&&<button className="xi-kick-secondary xi-restart" onClick={next} disabled={!loaded}><RotateCcw size={16}/> Restart</button>}
  </div>
 </div>
 {result&&<MatchResultDialog key={attempt} title={complete?challenge.name+" complete":descriptions[result].title} description={complete?mode==="final"?"All four football milestones are complete. Your journey is finished.":"Challenge completed. Your next football milestone is unlocked.":descriptions[result].message} success={result==="GOAL"} complete={complete} score={`${goals}/${target} goals`} reward={goalReward} allCollected={earnedRewards.length===portfolioRewardIds.length} primaryLabel={complete?nextName:"Next attempt"} onPrimary={complete?onContinue:next} onMenu={onMenu}/>}
 </section>;
}
