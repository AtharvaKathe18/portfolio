"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { ArrowLeft, ArrowRight, Award, BriefcaseBusiness, CircleHelp, Crosshair, Download, ExternalLink, Goal, RotateCcw, Shield, Trophy, UserRound, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MatchWorld, type Challenge, type Target, type Shot, type Outcome } from "./MatchWorld";
import about from "@/data/about.json";
import projects from "@/data/projects.json";
import skills from "@/data/skills.json";
import experience from "@/data/experience.json";
import achievements from "@/data/achievements.json";
import certificates from "@/data/certificates.json";
import timeline from "@/data/timeline.json";
import { siteConfig } from "@/data/site";
import "./matchday.css";

type Stage = "locker" | "trophies" | "match" | "portfolio";
type Section = "profile" | "skills" | "projects" | "experience" | "awards" | "contact";

const sections: { id: Section; title: string; icon: typeof UserRound }[] = [
  { id: "profile", title: "Profile", icon: UserRound },
  { id: "skills", title: "Technical skills", icon: Zap },
  { id: "projects", title: "Projects", icon: BriefcaseBusiness },
  { id: "experience", title: "Career & education", icon: Shield },
  { id: "awards", title: "Trophies & certificates", icon: Trophy },
  { id: "contact", title: "Contact", icon: Goal },
];
const rewardOrder: Section[] = ["profile","skills","projects","experience","awards","contact"];
const projectImages = [
  "/projects/Zylem/Screenshot%202026-08-11%20220840.png",
  "/projects/Open%20source%20Org%20finder/Screenshot%202026-08-11%20221011.png",
];
const documents=[
  "Introduction to Operating Systems Specialization.pdf",
  "API In Node.js REST APIs.pdf",
  "AWS Generative AI.pdf",
  "Google Cybersecurity Professional Certificate.pdf",
  "Full-stack Development with Django.pdf",
  "Introduction to Computer Vision and Image Processing.pdf",
];

export function ClubMark({small=false}:{small?:boolean}) {
  return <span className={`fc-crest ${small?"fc-crest-small":""}`} aria-label="Original Atharva football crest"><span>AK</span><b>07</b></span>;
}

function Portfolio({ section, onSection, progress }: {section:Section;onSection:(s:Section)=>void;progress:number}) {
  return <div className="fc-dossier">
    <aside className="fc-dossier-nav">
      <div className="fc-dossier-id"><ClubMark/><div><strong>Atharva Kathe</strong><small>Engineering portfolio</small></div></div>
      <nav aria-label="Portfolio sections">{sections.map(({id,title,icon:Icon})=><button key={id} className={id===section?"fc-tab active":"fc-tab"} onClick={()=>onSection(id)} aria-current={id===section?"page":undefined}><Icon size={17}/>{title}{rewardOrder.indexOf(id)<progress&&<Award size={15} className="fc-earned" aria-label="Match reward earned"/>}</button>)}</nav>
      <a className="fc-button fc-button-gold" href="/resume/Atharva_RESUME.pdf" target="_blank" rel="noreferrer"><Download size={16}/> CV / Resume</a>
    </aside>
    <div className="fc-dossier-body" key={section}>
      <p className="fc-kicker">ATHARVA KATHE / {sections.find(s=>s.id===section)?.title}</p>
      {section==="profile"&&<>
        <h1>Engineering a<br/>better game.</h1>
        <p className="fc-lead">{about.role}</p><p className="fc-copy">{about.bio}</p>
        <div className="fc-stat-strip"><div><b>8.51</b><span>CGPA / 10</span></div><div><b>2028</b><span>Graduation</span></div><div><b>Pune</b><span>India</span></div></div>
        <h2>Highlights</h2><ul className="fc-bullets">{about.highlights.map(h=><li key={h}>{h}</li>)}</ul>
        <div className="fc-actions"><button className="fc-button fc-button-gold" onClick={()=>onSection("projects")}>Explore projects <ArrowRight size={17}/></button><button className="fc-button" onClick={()=>onSection("contact")}>Get in touch</button></div>
      </>}
      {section==="skills"&&<><h1>Technical skills.</h1><p className="fc-copy">Programming, infrastructure and software engineering fundamentals.</p><div className="fc-skill-list">{skills.map(skill=><span key={skill.id}>{skill.name}</span>)}</div></>}
      {section==="projects"&&<><h1>Project highlights.</h1><div className="fc-project-grid">{projects.map((p,i)=><article key={p.id} className="fc-project">
        <div className="fc-project-image">{projectImages[i]&&<Image src={projectImages[i]} alt={`Screenshot of ${p.title}`} fill sizes="(max-width: 700px) 90vw, 45vw" style={{objectFit:"cover"}}/>}</div>
        <div className="fc-project-info"><h2>{p.title}</h2><p>{p.description}</p><p>{p.longDescription}</p><div className="fc-skill-list">{p.tech.map(t=><span key={t}>{t}</span>)}</div><a href={p.demo} target="_blank" rel="noreferrer" className="fc-link">Visit live project <ExternalLink size={15}/></a></div>
      </article>)}</div></>}
      {section==="experience"&&<><h1>Career & education.</h1>{experience.map(e=><article className="fc-entry" key={e.id}><p className="fc-kicker">{e.period}</p><h2>{e.role}</h2><p className="fc-lead">{e.company}</p><p>{e.description}</p><ul className="fc-bullets">{e.highlights.map(h=><li key={h}>{h}</li>)}</ul></article>)}<h2>Timeline</h2>{timeline.map(t=><article className="fc-entry" key={t.id}><p className="fc-kicker">{t.year}</p><h3>{t.title}</h3><p>{t.description}</p></article>)}</>}
      {section==="awards"&&<><h1>Hall of achievements.</h1><div className="fc-awards">{achievements.map(a=><article key={a.id} className="fc-entry"><Trophy size={22} color="#d5b774"/><h2>{a.title}</h2><p>{a.description}</p></article>)}</div><h2>Certifications</h2>{certificates.map(c=><article key={c.id} className="fc-entry"><p className="fc-kicker">{c.issuer} · {c.date}</p><h3>{c.title}</h3><p>{c.description}</p></article>)}<h2>Certificate documents</h2><div className="fc-skill-list">{documents.map(d=><a className="fc-link" key={d} href={`/certifications/${encodeURIComponent(d)}`} target="_blank" rel="noreferrer">{d.replace(".pdf","")} <ExternalLink size={13}/></a>)}</div></>}
      {section==="contact"&&<><h1>Let&apos;s work<br/>together.</h1><p className="fc-copy">Open to software engineering, infrastructure and cloud opportunities, internships and open-source collaborations.</p><p className="fc-lead">{about.location}</p><div className="fc-contact-links"><a href={`mailto:${about.email}`} className="fc-button fc-button-gold">{about.email} <ArrowRight size={18}/></a>{siteConfig.socials.map(s=><a key={s.label} href={s.href} className="fc-button" target="_blank" rel="noreferrer">{s.label} <ExternalLink size={17}/></a>)}</div><Link className="fc-link" href="/contact">Contact page <ArrowRight size={15}/></Link></>}
    </div>
  </div>;
}

class GraphicsBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export function FootballCareerGame() {
  const [stage,setStage]=useState<Stage>("locker");
  const [section,setSection]=useState<Section>("profile");
  const [mode,setMode]=useState<Challenge>("penalty");
  const [aim,setAim]=useState<Target>({x:2.35,y:1.58});
  const [power,setPower]=useState(76);
  const [curl,setCurl]=useState(.65);
  const [shot,setShot]=useState<Shot|null>(null);
  const [result,setResult]=useState<Outcome|null>(null);
  const [attempts,setAttempts]=useState<Outcome[]>([]);
  const [careerGoals,setCareerGoals]=useState(0);
  const [best,setBest]=useState({penalty:0,"free-kick":0});
  const [showHelp,setShowHelp]=useState(false);
  const [savedLoaded,setSavedLoaded]=useState(false);
  const [ready,setReady]=useState(false);
  const serial=useRef(0);
  const resolved=useRef<number|null>(null);
  const pendingShot=useRef(false);
  const score=attempts.filter(a=>a==="GOAL").length;
  const reward=Math.min(rewardOrder.length,careerGoals);
  const lastReward=result==="GOAL"&&careerGoals<=rewardOrder.length?rewardOrder[Math.max(0,careerGoals-1)]:null;
  const busy=shot!==null&&result===null;
  useEffect(()=>{
    if(new URLSearchParams(window.location.search).get("view")==="portfolio")setStage("portfolio");
    try{const stored=JSON.parse(localStorage.getItem("ak-matchday-v2")??"null");if(stored){setCareerGoals(Math.max(0,Number(stored.goals)||0));setBest({penalty:Math.max(0,Number(stored.penalty)||0),"free-kick":Math.max(0,Number(stored["free-kick"])||0)});}}catch{/* Private browsing can disable storage. */}
    setSavedLoaded(true);setReady(true);
  },[]);
  useEffect(()=>{
    if(!savedLoaded)return;
    try{localStorage.setItem("ak-matchday-v2",JSON.stringify({goals:careerGoals,...best}));}catch{/* Optional persistence. */}
  },[careerGoals,best,savedLoaded]);
  const startRound=useCallback((m:Challenge)=>{
    pendingShot.current=false;setMode(m);setShot(null);setResult(null);setAttempts([]);setAim({x:2.35,y:1.58});setPower(m==="penalty"?76:83);setCurl(.65);setShowHelp(false);setStage("match");
  },[]);
  const shoot=useCallback(()=>{
    if(stage!=="match"||pendingShot.current||shot||attempts.length>=5||showHelp)return;
    pendingShot.current=true;setResult(null);setShot({id:++serial.current,target:{...aim},power,curl,mode});
  },[stage,shot,aim,power,curl,mode,attempts.length,showHelp]);
  const onResult=useCallback((outcome:Outcome)=>{
    if(!shot||resolved.current===shot.id)return;
    resolved.current=shot.id;pendingShot.current=false;
    setResult(outcome);setAttempts(previous=>[...previous,outcome]);
    if(outcome==="GOAL"){
      setCareerGoals(g=>g+1);setBest(b=>({...b,[mode]:Math.max(b[mode],score+1)}));
    }
  },[shot,mode,score]);
  const nextKick=useCallback(()=>{
    if(attempts.length>=5){startRound(mode);return;}
    setResult(null);setShot(null);
  },[attempts.length,mode,startRound]);
  const openPortfolio=(id:Section="profile")=>{pendingShot.current=false;setShot(null);setResult(null);setSection(id);setStage("portfolio");};
  useEffect(()=>{
    const handle=(e:KeyboardEvent)=>{
      if(stage!=="match"||showHelp||e.altKey||e.ctrlKey||e.metaKey||e.repeat||["INPUT","BUTTON","TEXTAREA","SELECT","A"].includes((e.target as HTMLElement|null)?.tagName??""))return;
      if(e.code==="Space"){e.preventDefault();if(result)nextKick();else shoot();return;}
      if(shot)return;
      const steps:Record<string,[number,number]>={ArrowLeft:[-.19,0],ArrowRight:[.19,0],ArrowUp:[0,.13],ArrowDown:[0,-.13]};
      const step=steps[e.key];if(step){e.preventDefault();setAim(a=>({x:Math.max(-4.05,Math.min(4.05,a.x+step[0])),y:Math.max(.18,Math.min(2.85,a.y+step[1]))}));}
    };
    window.addEventListener("keydown",handle);return()=>window.removeEventListener("keydown",handle);
  },[stage,showHelp,shot,result,shoot,nextKick]);
  const fallback=<div className="fc-no-webgl"><h2>3D graphics are unavailable on this device.</h2><p>Your portfolio is still fully accessible.</p><button className="fc-button fc-button-gold" onClick={()=>openPortfolio()}>Read portfolio <ArrowRight size={18}/></button></div>;
  return <section className={`fc-shell ${stage==="match"?"fc-match-shell":""} ${stage==="portfolio"?"fc-portfolio-shell":""}`} aria-label="Atharva Kathe interactive football portfolio">
    <header className="fc-top">
      <div className="fc-brand"><ClubMark small/><div><b>ATHARVA KATHE</b><span>THE MATCHDAY PORTFOLIO</span></div></div>
      <nav className="fc-top-nav" aria-label="Matchday navigation">
        <button className={stage==="locker"?"active":""} onClick={()=>{setStage("locker");setShot(null);setResult(null);pendingShot.current=false;}}>Dressing room</button>
        <button className={stage==="trophies"?"active":""} onClick={()=>{setStage("trophies");setShot(null);setResult(null);pendingShot.current=false;}}>Trophy room</button>
        <button className={stage==="match"?"active":""} onClick={()=>startRound("penalty")}>Pitch</button>
        <button className={stage==="portfolio"?"active":""} onClick={()=>openPortfolio()}>Portfolio</button>
      </nav>
      <a className="fc-cv" href="/resume/Atharva_RESUME.pdf" target="_blank" rel="noreferrer"><Download size={16}/> <span>Resume</span></a>
    </header>
    {(stage==="locker"||stage==="trophies")&&<div className={`fc-intro fc-intro-${stage}`}>
      <div className="fc-intro-shade"/>
      <div className="fc-chapter"><span className="fc-kicker">{stage==="locker"?"CLUBHOUSE / DRESSING ROOM":"CLUBHOUSE / TROPHY GALLERY"}</span>
        <h1>{stage==="locker"?<>The road<br/>to the <em>top.</em></>:<>Every win<br/>leaves a <em>mark.</em></>}</h1>
        <p className="fc-intro-summary">{stage==="locker"?"I'm Atharva Kathe, a Computer Science & Engineering student building reliable software, backend systems and cloud skills. Explore my career through football.":"Two hackathon runner-up finishes, professional certifications and open-source contributions. Explore the real achievements, then test your finishing on the pitch."}</p>
        {stage==="locker"?<div className="fc-actions"><button className="fc-button fc-button-gold" onClick={()=>setStage("trophies")}>Walk to the trophies <ArrowRight size={19}/></button><button className="fc-button" onClick={()=>openPortfolio()}>View portfolio <ArrowRight size={17}/></button></div>:<><div className="fc-achievements-preview"><Trophy size={22}/><span>PCU Techeon · Runner-up<br/><small>Smart India Hackathon internal · Runner-up</small></span></div><div className="fc-actions"><button className="fc-button fc-button-gold" onClick={()=>startRound("penalty")}>Enter stadium <ArrowRight size={18}/></button><button className="fc-button" onClick={()=>openPortfolio("awards")}>View achievements</button></div></>}
        <button className="fc-link" onClick={()=>startRound("free-kick")}>Practice free kicks <ArrowRight size={15}/></button>
      </div>
      <div className="fc-intro-footer"><span><ClubMark small/> ORIGINAL FAN-INSPIRED CLUB IDENTITY</span><span>{reward}/{rewardOrder.length} career rewards earned</span></div>
    </div>}
    {stage==="portfolio"&&<Portfolio section={section} onSection={setSection} progress={reward}/>}
    {stage==="match"&&<div className="fc-match">
      <div className="fc-world">
        {ready&&<GraphicsBoundary fallback={fallback}><Canvas shadows dpr={[1,1.6]} camera={{position:[1.18,3.05,20.6],fov:41,near:.05,far:180}} gl={{antialias:true,powerPreference:"high-performance"}} fallback={fallback}><MatchWorld mode={mode} shot={shot} target={aim} onAim={setAim} onResult={onResult}/></Canvas></GraphicsBoundary>}
      </div>
      <div className="fc-match-shade" aria-hidden/>
      <div className="fc-scorebar">
        <div className="fc-score"><div className="fc-score-title"><ClubMark small/><div><strong>RONALDO <span>7</span></strong><small>SET-PIECE TRAINING</small></div></div><b className="fc-score-number">{score}<span>/5</span></b></div>
        <div className="fc-attempts" aria-label={`${attempts.length} of 5 attempts completed`}>{Array.from({length:5},(_,i)=><i key={i} className={attempts[i]==="GOAL"?"scored":attempts[i]?"missed":i===attempts.length?"current":""}>{attempts[i]==="GOAL"?"✓":attempts[i]?"×":i+1}</i>)}</div>
      </div>
      <div className="fc-match-side">
        <div className="fc-mode-tabs"><button disabled={busy} className={mode==="penalty"?"active":""} onClick={()=>startRound("penalty")}>Penalty</button><button disabled={busy} className={mode==="free-kick"?"active":""} onClick={()=>startRound("free-kick")}>Free kick</button></div>
        <p>{mode==="penalty"?"11 m · PENALTY SPOT":"20 m · FOUR-PLAYER WALL"}</p><p>Personal best {best[mode]}/5</p>
        <button className="fc-help" onClick={()=>setShowHelp(v=>!v)}><CircleHelp size={17}/> Controls</button>
      </div>
      <div className="fc-match-status" aria-live="polite">
        {busy?<span>SHOT IN PLAY</span>:result?<span className={result==="GOAL"?"goal":""}>{result==="GOAL"?"GOAL!":result==="POST"?"OFF THE POST":result==="BLOCKED"?"BLOCKED BY THE WALL":result==="SAVED"?"SAVED":"OFF TARGET"}</span>:<span><Crosshair size={15}/> AIM INSIDE THE GOAL</span>}
        {lastReward&&<button className="fc-reward" onClick={()=>openPortfolio(lastReward)}><Award size={17}/> New portfolio reward: {sections.find(s=>s.id===lastReward)?.title} <ArrowRight size={15}/></button>}
        {result&&attempts.length===5&&<p>Round complete · {score} of 5 scored</p>}
      </div>
      <div className="fc-match-controls">
        <div className="fc-controls-left">
          <div className="fc-control-heading"><span><Crosshair size={16}/> AIM</span><small>Click the net or use arrows</small></div>
          <div className="fc-aim-buttons" aria-label="Aim controls">
            <button disabled={!!shot} aria-label="Aim left" onClick={()=>setAim(a=>({...a,x:Math.max(-4.05,a.x-.35)}))}>←</button>
            <button disabled={!!shot} aria-label="Aim up" onClick={()=>setAim(a=>({...a,y:Math.min(2.85,a.y+.24)}))}>↑</button>
            <button disabled={!!shot} aria-label="Aim down" onClick={()=>setAim(a=>({...a,y:Math.max(.18,a.y-.24)}))}>↓</button>
            <button disabled={!!shot} aria-label="Aim right" onClick={()=>setAim(a=>({...a,x:Math.min(4.05,a.x+.35)}))}>→</button>
          </div>
        </div>
        <div className="fc-power-panel">
          <label htmlFor="shot-power">POWER <b>{power}%</b></label><input id="shot-power" type="range" min="20" max="100" value={power} disabled={!!shot} onChange={e=>setPower(Number(e.target.value))}/><small>High power reduces accuracy</small>
          {mode==="free-kick"&&<><label htmlFor="shot-curl">CURL <b>{curl===0?"STRAIGHT":curl>0?"RIGHT":"LEFT"}</b></label><input id="shot-curl" type="range" min="-1" max="1" step=".05" value={curl} disabled={!!shot} onChange={e=>setCurl(Number(e.target.value))}/></>}
        </div>
        <div className="fc-shoot-panel">
          <button className="fc-button fc-shoot-button" disabled={busy} onClick={result?nextKick:shoot}>{busy?"IN PLAY":result?attempts.length===5?<><RotateCcw size={19}/> Retry round</>:<>Next kick <ArrowRight size={18}/></>:<><Goal size={21}/> SHOOT</>}</button>
          <small>SPACE · {result?"Continue":"Strike the ball"}</small>
        </div>
      </div>
      <button onClick={()=>openPortfolio(lastReward??"profile")} className="fc-progress"><Trophy size={16}/> <span>{reward}/{rewardOrder.length} career cards</span><ArrowRight size={15}/></button>
      {showHelp&&<div className="fc-help-backdrop"><div className="fc-help-dialog" role="dialog" aria-modal="true" aria-label="How to play"><h2>Training instructions</h2><ul><li>Click or tap inside the goal to aim. Arrow keys adjust the target.</li><li>Set shot power, then press Shoot or Space. Excessive power affects accuracy.</li><li>Free kicks use curl to bend the ball around the jumping wall.</li><li>The goalkeeper moves and dives. Five attempts per round.</li><li>Each goal earns a career card. Your full portfolio is available at any time.</li></ul><button className="fc-button fc-button-gold" onClick={()=>setShowHelp(false)}>Continue <ArrowRight size={16}/></button><button className="fc-link" onClick={()=>openPortfolio()}><ArrowLeft size={16}/> View portfolio instead</button></div></div>}
    </div>}
  </section>;
}
