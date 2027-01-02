"use client";
import dynamic from "next/dynamic";
import {useEffect,useRef,useState,useCallback} from "react";
import Link from "next/link";
import {ArrowRight,ChevronLeft,ChevronRight,Monitor,Map,Menu,Check,LockKeyhole,Download,ExternalLink,X,ZoomIn,ZoomOut,RotateCcw,Move,Volume2,VolumeX} from "lucide-react";
import {route,profile,trophies,lockers,milestones,type SceneId,type MilestoneId} from "./content";
import {useJourney} from "./store";
import {preloadScene} from "./sceneLoaders";
import {portfolioRewardIds,portfolioRewardTitles} from "./portfolio-rewards";
import {portfolioHref} from "./portfolio-routes";
import {unlockStadiumAudio,setStadiumSound,setStadiumCrowd,stopStadiumEffects,stadiumVisibility,playStadiumCue} from "./stadium-audio";
import {cameraCommand} from "./cameraCommand";
import DetailPanel from "./DetailPanel";
import PhotoStage from "./PhotoStage";
import "./final-xi.css";
const SceneStage=dynamic(()=>import("./SceneStage"),{ssr:false,loading:()=> <div className="xi-loading">Entering stadium…</div>});
const Penalty=dynamic(()=>import("@/components/game/FootballCareerGame").then(m=>m.FootballCareerGame),{ssr:false});
const Challenge=dynamic(()=>import("./ChallengeMatch"),{ssr:false});
type FocusOption={id:string;title:string};
const controls:Partial<Record<SceneId,FocusOption[]>>={
 bus:[{id:"identity",title:"Player identity"}],
 entrance:[{id:"languages",title:"Programming languages"},{id:"systems",title:"Systems and cloud"},{id:"education",title:"Education"},{id:"opensource",title:"Open source"}],
 museum:trophies.map(t=>({id:t.id,title:t.title})),
 locker:lockers.map(p=>({id:p.id,title:p.title})),
 tunnel:[{id:"resume",title:"Resume"},{id:"github",title:"GitHub"},{id:"linkedin",title:"LinkedIn"},{id:"contact",title:"Contact"}]
};
const descriptions:Record<SceneId,string>={
 bus:"Software engineering · Cloud infrastructure · Open source",entrance:"Explore the stadium's technical and professional displays.",museum:"Select any trophy to reveal the achievement it represents.",locker:"Open a locker to discover the engineering behind each project.",tunnel:"Connect with Atharva before heading onto the pitch.",pitch:"Four challenges. One shared stadium."
};
export default function FinalXI({startInStadium=false}:{startInStadium?:boolean}){
 const scene=useJourney(s=>s.scene),go=useJourney(s=>s.go),visited=useJourney(s=>s.visited),quality=useJourney(s=>s.quality),setQuality=useJourney(s=>s.setQuality),guided=useJourney(s=>s.guided),setGuided=useJourney(s=>s.setGuided),discovered=useJourney(s=>s.discovered),discover=useJourney(s=>s.discover),completed=useJourney(s=>s.completed),complete=useJourney(s=>s.complete);
 const earnedRewards=useJourney(s=>s.earnedRewards);
 const sound=useJourney(s=>s.sound),setSound=useJourney(s=>s.setSound);
 useEffect(()=>{const unlock=()=>unlockStadiumAudio();window.addEventListener("pointerdown",unlock,true);window.addEventListener("keydown",unlock,true);document.addEventListener("visibilitychange",stadiumVisibility);return()=>{window.removeEventListener("pointerdown",unlock,true);window.removeEventListener("keydown",unlock,true);document.removeEventListener("visibilitychange",stadiumVisibility);setStadiumCrowd(0);stopStadiumEffects();};},[]);
 useEffect(()=>{setStadiumSound(sound);},[sound]);
 useEffect(()=>{setStadiumCrowd(scene==="pitch"?.32:scene==="tunnel"?.08:0);},[scene]);
 const toggleSound=()=>{const next=!sound;setSound(next);setStadiumSound(next);if(next)unlockStadiumAudio();};
 const [selected,setSelected]=useState<string|null>(null),[open,setOpen]=useState(false),[showMap,setShowMap]=useState(false),[photographic,setPhotographic]=useState(false),[webGL,setWebGL]=useState(true),[ready,setReady]=useState(false),[challenge,setChallenge]=useState<MilestoneId|null>(null),[showChallenges,setShowChallenges]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),navTimer=useRef<ReturnType<typeof setTimeout>|null>(null),coverTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [covered,setCovered]=useState(false),[exiting,setExiting]=useState(false),[walking,setWalking]=useState(false),[arrivedFrom,setArrivedFrom]=useState<SceneId|null>(null);const requestedScene=useRef<SceneId|null>(null),walkTarget=useRef<SceneId|null>(null);
 useEffect(()=>{
  // Detect restricted corporate browsers before mounting the renderer; WebGL
  // creation errors can otherwise leave a blank canvas before R3F's fallback.
  let supported=false;
  try{const probe=document.createElement("canvas").getContext("webgl2");supported=Boolean(probe);probe?.getExtension("WEBGL_lose_context")?.loseContext();}catch{/* WebGL is blocked or unavailable. */}
  const smallScreen=window.matchMedia("(max-width:700px), (pointer:coarse) and (max-width:1024px)").matches;
  const params=new URLSearchParams(window.location.search);
  const directEntry=startInStadium||params.get("view")==="play"||route.some(r=>r.id===params.get("scene"));
  // Use interactive 3D on capable devices; photo mode is only a fallback or explicit opt-in.
  if(directEntry){
   go("bus");
   if(smallScreen&&supported)setQuality("balanced");
  }
  setWebGL(supported);setPhotographic(params.get("render")==="photo");setReady(true);
 },[startInStadium,go,setQuality]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);if(navTimer.current)clearTimeout(navTimer.current);if(coverTimer.current)clearTimeout(coverTimer.current)},[]);
 const move=useCallback((id:SceneId)=>{
  if(timer.current)clearTimeout(timer.current);if(navTimer.current)clearTimeout(navTimer.current);if(coverTimer.current)clearTimeout(coverTimer.current);
  setOpen(false);setShowMap(false);setShowChallenges(false);walkTarget.current=null;requestedScene.current=id;setCovered(true);
  const same=id===useJourney.getState().scene&&!document.querySelector(".xi-back-match");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  navTimer.current=setTimeout(()=>{setExiting(false);setWalking(false);setArrivedFrom(null);setSelected(null);setChallenge(null);go(id);coverTimer.current=setTimeout(()=>{setCovered(false);requestedScene.current=null;},3200);if(same){setCovered(false);requestedScene.current=null;}},reduced?0:260);
 },[go]);
 const beginExit=useCallback(()=>{if(photographic||window.matchMedia("(prefers-reduced-motion: reduce)").matches){move("entrance");return;}if(timer.current)clearTimeout(timer.current);preloadScene("entrance");setOpen(false);setSelected(null);setExiting(true);},[photographic,move]);
 const enterConnectedRoom=useCallback((id:SceneId)=>{
  // The camera has already crossed into the next room. Promote the existing
  // 3D room without a black cover or a timer-driven scene reload.
  const from=useJourney.getState().scene;walkTarget.current=null;requestedScene.current=null;
  setArrivedFrom(from);setShowChallenges(false);setExiting(false);setWalking(false);setSelected(null);setOpen(false);setCovered(false);go(id);
 },[go]);
 const finishExit=useCallback(()=>enterConnectedRoom("entrance"),[enterConnectedRoom]);
 const finishWalk=useCallback(()=>{const target=walkTarget.current;if(target)enterConnectedRoom(target);},[enterConnectedRoom]);
 const advance=useCallback((id:SceneId)=>{
  if(walking||exiting)return;
  if(photographic||!guided||window.matchMedia("(prefers-reduced-motion: reduce)").matches){move(id);return;}
  if(timer.current)clearTimeout(timer.current);setOpen(false);setShowMap(false);walkTarget.current=id;preloadScene(id);setWalking(true);
 },[walking,exiting,photographic,guided,move]);
 const sceneReady=useCallback((id:SceneId)=>{if(requestedScene.current===id){requestedScene.current=null;if(coverTimer.current)clearTimeout(coverTimer.current);setCovered(false);}},[]);
 useEffect(()=>{if(!ready)return;const p=new URLSearchParams(window.location.search);if(p.get("view")==="portfolio"){window.location.replace(portfolioHref(p.get("section")));return;}if(p.get("view")==="play"){move("pitch");return;}const requested=route.find(r=>r.id===p.get("scene"));if(requested)move(requested.id);},[ready,move]);
 const switchChallenge=useCallback((id:MilestoneId|null)=>{
  if(id&&!webGL)return;
  if(navTimer.current)clearTimeout(navTimer.current);if(coverTimer.current)clearTimeout(coverTimer.current);
  requestedScene.current="pitch";setCovered(true);
  navTimer.current=setTimeout(()=>{setChallenge(id);setShowChallenges(!id);coverTimer.current=setTimeout(()=>{requestedScene.current=null;setCovered(false);},4000);},window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:260);
 },[webGL]);
 const matchReady=useCallback(()=>sceneReady("pitch"),[sceneReady]);
 useEffect(()=>{if(scene==="pitch"&&!challenge&&photographic){const id=setTimeout(()=>sceneReady("pitch"),100);return()=>clearTimeout(id)}},[scene,challenge,photographic,sceneReady]);
 const select=useCallback((id:string)=>{if(walking||exiting)return;if(photographic&&scene==="locker")playStadiumCue("locker",.45);if(timer.current)clearTimeout(timer.current);setSelected(id);setOpen(false);const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;timer.current=setTimeout(()=>{setOpen(true);if(scene==="museum")discover(id);},reduce?0:photographic?100:scene==="museum"||scene==="locker"?950:150);},[scene,discover,photographic,walking,exiting]);
 const close=()=>{setOpen(false);if(scene!=="locker")setSelected(null);};
 const index=route.findIndex(s=>s.id===scene);
 const finishPenalty=useCallback(()=>{complete("penalty")},[complete]);
 const finishChallenge=useCallback(()=>{if(challenge){complete(challenge)}},[challenge,complete]);
 const next=route[Math.min(index+1,route.length-1)];
 const cameraControls=<div className={`xi-camera-controls ${scene==="pitch"&&!challenge?"pitch-menu":""}`} aria-label="Camera controls"><span><Move size={14}/> {challenge?"Right drag to look":"Drag to look · 360°"}</span><div><button aria-label="Look left" onClick={()=>cameraCommand("left")}><ChevronLeft size={17}/></button><button aria-label="Look right" onClick={()=>cameraCommand("right")}><ChevronRight size={17}/></button><button aria-label="Zoom out" onClick={()=>cameraCommand("out")}><ZoomOut size={17}/></button><button aria-label="Zoom in" onClick={()=>cameraCommand("in")}><ZoomIn size={17}/></button><button aria-label="Reset view" onClick={()=>cameraCommand("reset")}><RotateCcw size={17}/></button></div><small>Scroll or pinch to zoom</small></div>;
 if(!ready)return <div className="xi-shell xi-initial"><span>THE FINAL XI</span><p>Preparing your stadium arrival…</p><Link className="xi-start-portfolio" href="/portfolio">View standard portfolio <ArrowRight size={18}/></Link><small>No 3D or gameplay required</small></div>;
 if(!webGL&&!photographic)return <div className="xi-shell xi-mobile"><div className="xi-mobile-art"/><div className="xi-mobile-content"><p className="xi-eyebrow">THE FINAL XI</p><h1>Interactive stadium</h1><p>This browser cannot currently render WebGL 2. Enable hardware acceleration or use another browser to explore the real-time 3D environments and football challenges.</p><div className="xi-mobile-links"><Link href="/portfolio">View complete portfolio <ArrowRight size={17}/></Link><button onClick={()=>setPhotographic(true)}>Open optional photographic preview <ArrowRight size={17}/></button></div></div></div>;
 return <div className={`xi-shell ${photographic&&!challenge?"xi-documentary":""}`}>
 <header className="xi-header"><button className="xi-brand" onClick={()=>move("bus")} aria-label="Return to team bus"><span>THE FINAL XI<small>ATHARVA KATHE</small></span></button>
 <nav aria-label="Journey navigation" className="xi-route">{route.map(s=><button key={s.id} className={scene===s.id?"active":""} onPointerEnter={()=>{if(!photographic)preloadScene(s.id)}} onFocus={()=>{if(!photographic)preloadScene(s.id)}} onClick={()=>move(s.id)} aria-current={scene===s.id?"step":undefined}>{s.name}{visited.includes(s.id)&&scene!==s.id&&<Check size={12}/>}</button>)}</nav>
 <div className="xi-header-actions"><Link className="xi-recruiter-link" href="/portfolio">View portfolio <ArrowRight size={16}/></Link>{!challenge&&webGL&&photographic&&<button className="xi-view-switch" onClick={()=>{setSelected(null);setOpen(false);setExiting(false);setPhotographic(false)}} aria-label="Switch to interactive 3D"><Monitor size={16}/>Explore in 3D</button>}{(!photographic||challenge)&&webGL&&<button onClick={()=>setQuality(quality==="ultra"?"balanced":"ultra")} aria-label="Change graphics quality"><Monitor size={16}/>{quality==="ultra"?"Ultra":"Balanced"}</button>}<button className="xi-sound-toggle" onClick={toggleSound} aria-label={sound?"Mute stadium sound":"Enable stadium sound"} aria-pressed={sound} title={sound?"Mute sound":"Enable sound"}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}<span>{sound?"Sound on":"Sound off"}</span></button><button onClick={()=>setShowMap(v=>!v)} aria-label="Open journey map"><Menu size={20}/></button></div></header>
 {!challenge&&<section className="xi-interior" aria-label={route[index].name}><div className="xi-scene-toolbar"><div className="xi-scene-info"><p className="xi-eyebrow">{scene==="bus"?"B.Tech CSE · 2028":"The Final XI"}</p><h1>{scene==="bus"?profile.name:route[index].name}</h1><p>{descriptions[scene]}</p>{scene==="museum"&&<span className="xi-discovered">{discovered.filter(id=>trophies.some(t=>t.id===id)).length} / {trophies.length} discovered</span>}</div>{!photographic&&cameraControls}</div><div className="xi-interior-viewport">{photographic?(scene==="pitch"?<div className="xi-real-pitch-image" role="img" aria-label="Football stadium"/>:<PhotoStage key={scene} scene={scene} options={controls[scene]??[]} selected={selected} discovered={discovered} onSelect={select} onReady={sceneReady}/>):<SceneStage scene={scene} selected={selected} onSelect={select} onFallback={()=>{setPhotographic(true);setExiting(false);setWalking(false);if(walkTarget.current)move(walkTarget.current)}} onReady={sceneReady} exiting={exiting} onExit={beginExit} onExitComplete={finishExit} walking={walking} onWalkComplete={finishWalk} arrivedFrom={arrivedFrom}/>} {scene==="pitch"&&showChallenges&&<div className="xi-pitch-menu-overlay"><div className="xi-challenge-menu"><button className="xi-close-challenges" aria-label="Close challenge selection" onClick={()=>setShowChallenges(false)}><X size={20}/></button><p className="xi-eyebrow">THE PITCH</p><h1>Match milestones</h1><p>{webGL?"Score goals to collect portfolio sections and complete challenges to unlock the next match.":"This device cannot run WebGL football gameplay. You can still explore all portfolio sections and certificates."}</p><div className="xi-milestones">{milestones.map((m,i)=>{const unlocked=i===0||completed.includes(milestones[i-1].id);return <button disabled={!webGL||!unlocked} key={m.id} onClick={()=>switchChallenge(m.id)}><span className="xi-mile-number">{String(i+1).padStart(2,"0")}</span><div><b>{m.name}</b><small>{m.description}</small></div>{completed.includes(m.id)?<Check size={22}/>:unlocked?<ArrowRight size={22}/>:<LockKeyhole size={18}/>}</button>})}</div><div className="xi-portfolio-collection"><h2>Portfolio rewards <span>{earnedRewards.length} / {portfolioRewardIds.length}</span></h2><div>{portfolioRewardIds.map(id=>earnedRewards.includes(id)?<Link key={id} href={portfolioHref(id)} target="_blank" rel="noreferrer"><Check size={15}/>{portfolioRewardTitles[id]}<ExternalLink size={13}/></Link>:<span key={id}><LockKeyhole size={14}/>{portfolioRewardTitles[id]}</span>)}</div></div><Link href="/portfolio">Skip gameplay — view portfolio <ExternalLink size={15}/></Link></div></div>}</div><div className="xi-bottom">{scene==="pitch"?<span className="xi-photo-step">Explore the stadium · Drag to look around</span>:!photographic?<div className="xi-object-selector"><label htmlFor="xi-object">{scene==="museum"?"Choose trophy":scene==="locker"?"Choose locker":"Explore"}</label><select id="xi-object" value={selected??""} onChange={e=>{if(e.target.value)select(e.target.value)}}><option value="" disabled>Select an exhibit</option>{controls[scene]?.map(o=><option value={o.id} key={o.id}>{o.title}</option>)}</select>{scene==="locker"&&selected&&!open&&<div className="xi-locker-actions"><button onClick={()=>{setOpen(true)}}>View project</button><button onClick={()=>setSelected(null)}>Close locker</button></div>}</div>:<span className="xi-photo-step">{index+1} of {route.length} · {route[index].name}</span>}
 <div className="xi-advance">{scene==="bus"&&<Link className="xi-skip-game" href="/portfolio">Skip 3D · View portfolio <ArrowRight size={16}/></Link>}{index>0&&<button aria-label="Previous scene" onClick={()=>move(route[index-1].id)}><ChevronLeft size={20}/></button>}<button className="xi-primary" disabled={exiting||walking||covered} onClick={()=>scene==="pitch"?setShowChallenges(v=>!v):scene==="bus"?beginExit():advance(next.id)}>{scene==="pitch"?(showChallenges?"Return to pitch":"Choose football challenge"):scene==="bus"?(exiting?"Stepping off the bus…":"Exit the bus"):walking?`Walking to ${next.name.toLowerCase()}…`:scene==="tunnel"?"Enter the pitch":`Continue to ${next.name.toLowerCase()}`} <ChevronRight size={20}/></button></div></div></section>}
 {scene==="pitch"&&challenge&&<div className="xi-pitch"><><button className="xi-back-match" onClick={()=>switchChallenge(null)}><ChevronLeft size={16}/> Challenge selection</button>{challenge==="penalty"?<Penalty onMilestoneComplete={finishPenalty} onMilestoneContinue={()=>switchChallenge("freekick")} onGraphicsQualityChange={high=>setQuality(high?"ultra":"balanced")} graphicsHigh={quality==="ultra"} onGraphicsReady={matchReady} embedded/>:<Challenge key={challenge} mode={challenge} onComplete={finishChallenge} onContinue={()=>switchChallenge(challenge==="freekick"?"breakaway":challenge==="breakaway"?"final":null)} onMenu={()=>switchChallenge(null)} onGraphicsReady={matchReady} cameraControls={challenge==="freekick"?cameraControls:undefined}/>}</></div>}
 <div className={`xi-transition ${covered?"covered":""}`} aria-hidden="true"/>
 {scene==="pitch"&&challenge&&challenge!=="freekick"&&cameraControls}
 <footer className="xi-footer"><div>{(!photographic||challenge)&&<button onClick={()=>setGuided(!guided)}>{guided?"Guided camera: on":"Guided camera: off"}</button>}<button onClick={()=>setShowMap(!showMap)}><Map size={14}/> Journey map</button></div><div><Link href="/portfolio/projects">Projects</Link><Link href="/portfolio/certifications">Certificates</Link><a href={profile.resume} download>Resume <Download size={14}/></a><Link href="/portfolio/contact">Contact</Link>{scene==="pitch"&&<Link href="/portfolio#photography-credit">Photo credit</Link>}</div></footer>
 {showMap&&<aside className="xi-map"><header><strong>Stadium journey</strong><button onClick={()=>setShowMap(false)} aria-label="Close map"><X size={20}/></button></header>{route.map(s=><button key={s.id} onClick={()=>move(s.id)}><span>{s.name}<small>{s.hint}</small></span>{visited.includes(s.id)?<Check size={17}/>:<ArrowRight size={17}/>}</button>)}<Link href="/portfolio">View standard portfolio <ExternalLink size={16}/></Link></aside>}
 {open&&selected&&<DetailPanel key={selected} scene={scene} id={selected} onClose={close}/>}
 </div>;
}
