"use client";
import {portfolioHref} from "@/components/final-xi/portfolio-routes";
import {matchKeyboard,markMatchPointer,clearMatchPointer} from "./keyboard-controls";

import { Component, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import AdaptiveDpr from "@/components/final-xi/AdaptiveDpr";
import { Canvas } from "@react-three/fiber";
import { ArrowRight, Award, BriefcaseBusiness, CircleHelp, Crosshair, Download, ExternalLink, Goal, Maximize, Minimize, RotateCcw, Shield, Trophy, UserRound, Zap, LockKeyhole, Sparkles, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MatchWorld, type Target, type Shot, type Outcome } from "./MatchWorld";
import about from "@/data/about.json";
import projects from "@/data/projects.json";
import skills from "@/data/skills.json";
import experience from "@/data/experience.json";
import achievements from "@/data/achievements.json";
import certificates from "@/data/certificates.json";
import timeline from "@/data/timeline.json";
import { siteConfig } from "@/data/site";
import "./matchday.css";
import MatchResultDialog from "./MatchResultDialog";

type Stage = "match" | "portfolio";
type Section = "profile" | "skills" | "projects" | "experience" | "awards" | "contact";

const sections: { id: Section; title: string; icon: typeof UserRound }[] = [
  { id: "profile", title: "Profile", icon: UserRound },
  { id: "skills", title: "Technical skills", icon: Zap },
  { id: "projects", title: "Projects", icon: BriefcaseBusiness },
  { id: "experience", title: "Career & education", icon: Shield },
  { id: "awards", title: "Trophies & certificates", icon: Trophy },
  { id: "contact", title: "Contact", icon: Goal },
];
const projectImages = [
  "/projects/Zylem/Screenshot%202026-08-11%20220840.png",
  "/projects/Open%20source%20Org%20finder/Screenshot%202026-08-11%20221011.png",
];
const documents = [
  {name:"Introduction to Operating Systems Specialization.pdf",certId:"cert-1",preview:"introduction-to-operating-systems-specialization"},
  {name:"Programming with C++.pdf",certId:"cert-2",preview:"programming-with-c"},
  {name:"API In Node.js REST APIs.pdf",certId:"cert-3",preview:"api-in-node-js-rest-apis"},
  {name:"Linux and SQL.pdf",certId:"cert-4",preview:"linux-and-sql"},
  {name:"Networks and Network Security.pdf",certId:"cert-5",preview:"networks-and-network-security"},
  {name:"Agile Project Management.pdf",certId:"cert-6",preview:"agile-project-management"},
  {name:"AWS Generative AI.pdf",preview:"aws-generative-ai"},
  {name:"Google Cybersecurity Professional Certificate.pdf",preview:"google-cybersecurity-professional-certificate"},
  {name:"Full-stack Development with Django.pdf",preview:"full-stack-development-with-django"},
  {name:"Introduction to Computer Vision and Image Processing.pdf",preview:"introduction-to-computer-vision-and-image-processing"},
];
type Reward = {section:Section;title:string;detail:string;tags?:string[];document?:typeof documents[number]};
const rewards:Reward[] = [
  {section:"profile",title:about.name,detail:about.role,tags:["8.51 / 10 CGPA","B.Tech CSE","Class of 2028"]},
  {section:"skills",title:"Technical skills",detail:"Programming, backend systems and cloud infrastructure.",tags:skills.slice(0,8).map(s=>s.name)},
  {section:"projects",title:projects[0].title,detail:projects[0].description,tags:projects[0].tech.slice(0,4)},
  {section:"experience",title:experience[0].role,detail:experience[0].company,tags:["GitHub","Open source"]},
  {section:"awards",title:achievements[0].title,detail:achievements[0].description},
  {section:"contact",title:"Contact & resume",detail:about.email,tags:["Pune, India","Open to opportunities"]},
  {section:"projects",title:projects[1].title,detail:projects[1].description,tags:projects[1].tech.slice(0,4)},
  ...documents.map(d=>{const c=certificates.find(c=>c.id===d.certId);return {section:"awards" as const,title:c?.title??d.name.replace(".pdf",""),detail:c?`${c.issuer} · ${c.date}`:"Professional certification",document:d};}),
  {section:"awards",title:achievements[1].title,detail:achievements[1].description},
];
const certificateUrl=(name:string)=>`/certifications/${encodeURIComponent(name)}`;
function CertificateCabinet(){
  return <>
    <div className="fc-cabinet-heading"><div><p className="fc-kicker">ATHARVA KATHE</p><h1>Trophy cabinet.</h1><p>Hackathon achievements, open-source milestones and professional credentials.</p></div><div className="fc-cabinet-count"><Trophy size={29}/><b>{documents.length}</b><span>PDF certificates</span></div></div>
    <div className="fc-awards">{achievements.map(a=><article key={a.id} className="fc-entry"><Trophy size={22} color="#d5b774"/><h2>{a.title}</h2><p>{a.description}</p></article>)}</div>
    <h2 className="fc-cabinet-title">Certificate collection</h2>
    <div className="fc-certificate-grid">{documents.map(d=>{
      const c=certificates.find(c=>c.id===d.certId);
      return <article className="fc-cert" key={d.name}>
        <a href={certificateUrl(d.name)} className="fc-cert-frame" target="_blank" rel="noreferrer" aria-label={`View ${d.name}`}>
          <Image src={`/certifications/previews/${d.preview}.webp`} alt={`Preview of ${d.name.replace(".pdf","")}`} fill sizes="(max-width: 640px) 90vw, (max-width: 1000px) 40vw, 28vw" style={{objectFit:"contain"}}/>
        </a>
        <div className="fc-cert-info">{c&&<p className="fc-kicker">{c.issuer} · {c.date}</p>}<h3>{c?.title??d.name.replace(".pdf","")}</h3>{c&&<p>{c.description}</p>}
          <div className="fc-cert-actions"><a href={certificateUrl(d.name)} target="_blank" rel="noreferrer" className="fc-link">View PDF <ExternalLink size={13}/></a><a href={certificateUrl(d.name)} download={d.name} className="fc-button fc-button-gold"><Download size={15}/> Download PDF</a></div>
        </div>
      </article>;
    })}</div>
  </>;
}
function RewardReveal({item,index,onOpen,onContinue,continueLabel="Next kick",milestone=false}:{item:Reward;index:number;onOpen:()=>void;onContinue:()=>void;continueLabel?:string;milestone?:boolean}){
  const Icon=sections.find(s=>s.id===item.section)?.icon??Award;
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const node=dialog.current;
    if(node&&!node.open)node.showModal();
    return()=>{if(node?.open)node.close();};
  },[]);
  const projectIndex=projects.findIndex(p=>p.title===item.title);
  const image=item.document?`/certifications/previews/${item.document.preview}.webp`:projectIndex>=0?projectImages[projectIndex]:undefined;
  return <dialog ref={dialog} className="fc-reward-dialog" aria-label="New reward unlocked" aria-labelledby="fc-reward-title" onCancel={e=>{e.preventDefault();onContinue();}}>
    <div className="fc-reward-burst" aria-hidden>{Array.from({length:14},(_,i)=><i key={i} style={{"--angle":`${i*360/14}deg`,"--delay":`${i%4*.035}s`} as CSSProperties}/>)}</div>
    <div className="fc-reward-banner"><span><CheckCircle2 size={16}/> {milestone?"CHALLENGE COMPLETE":"GOAL SCORED"}</span><span>CAREER CARD {String(index).padStart(2,"0")} / {rewards.length}</span></div>
    <div className="fc-reward-art">
      <div className="fc-reward-orbit" aria-hidden/><div className="fc-reward-orbit fc-reward-orbit-inner" aria-hidden/>
      {image?<div className="fc-reward-image"><Image src={image} alt={item.title} fill sizes="(max-width: 640px) 260px, 350px" style={{objectFit:item.document?"contain":"cover"}}/></div>:<div className="fc-collectible-emblem"><Icon size={58} strokeWidth={1.25}/><span>AK <b>07</b></span></div>}
      <span className="fc-unlocked-chip"><Sparkles size={15}/> NEW UNLOCK</span>
    </div>
    <div className="fc-reward-info">
      <p className="fc-kicker">{sections.find(s=>s.id===item.section)?.title}</p>
      <h2 id="fc-reward-title">{item.title}</h2><p className="fc-reward-detail">{item.detail}</p>
      {item.tags&&<div className="fc-unlock-tags">{item.tags.map(t=><span key={t}>{t}</span>)}</div>}
      <div className="fc-collection-meter"><div><span>Career collection</span><b>{index} / {rewards.length}</b></div><progress value={index} max={rewards.length} aria-label="Career cards collected"/></div>
      {item.document&&<a className="fc-link fc-reward-download" href={certificateUrl(item.document.name)} download={item.document.name}><Download size={16}/> Download certificate</a>}
      <div className="fc-reward-actions"><button className="fc-button" onClick={onOpen}>View details <ArrowRight size={15}/></button><button className="fc-button fc-button-gold" onClick={onContinue} autoFocus>{continueLabel} <ArrowRight size={15}/></button></div>
    </div>
  </dialog>;
}

function CareerCollection({progress,onSection}:{progress:number;onSection:(s:Section)=>void}){
  return <section className="fc-collection" aria-label="Career card collection">
    <div className="fc-collection-head"><div><p className="fc-kicker">MATCH REWARDS</p><h2>Career card collection</h2><p>Score penalties to collect milestones. Every portfolio section is always available.</p></div><div className="fc-collection-count"><Trophy size={23}/><b>{progress}<small> / {rewards.length}</small></b></div></div>
    <progress value={progress} max={rewards.length} aria-label="Career cards collected"/>
    <div className="fc-collection-grid">{rewards.map((r,i)=>{
      const earned=i<progress,Icon=sections.find(s=>s.id===r.section)?.icon??Award;
      return <button key={`${r.title}-${i}`} className={`fc-career-tile ${earned?"earned":""}`} onClick={()=>onSection(r.section)} aria-label={`${r.title}, ${earned?"collected":"not yet collected"}, view section`}><span className="fc-tile-index">{String(i+1).padStart(2,"0")}</span><Icon size={24} strokeWidth={1.5}/><strong>{r.title}</strong><small>{earned?<><CheckCircle2 size={12}/> Collected</>:<><LockKeyhole size={12}/> Earn in match</>}</small></button>;
    })}</div>
  </section>;
}


export function ClubMark({small=false}:{small?:boolean}) {
  return <span className={`fc-crest ${small?"fc-crest-small":""}`} aria-label="Original Atharva football crest"><span>AK</span><b>07</b></span>;
}

function Portfolio({ section, onSection, progress }: {section:Section;onSection:(s:Section)=>void;progress:number}) {
  return <div className="fc-dossier">
    <aside className="fc-dossier-nav">
      <div className="fc-dossier-id"><ClubMark/><div><strong>Atharva Kathe</strong><small>Engineering portfolio</small></div></div>
      <nav aria-label="Portfolio sections">{sections.map(({id,title,icon:Icon})=><button key={id} className={id===section?"fc-tab active":"fc-tab"} onClick={()=>onSection(id)} aria-current={id===section?"page":undefined}><Icon size={17}/>{title}{rewards.slice(0,progress).some(r=>r.section===id)&&<Award size={15} className="fc-earned" aria-label="Match reward earned"/>}</button>)}</nav>
      <a className="fc-button fc-button-gold" href="/resume/Atharva_RESUME.pdf" target="_blank" rel="noreferrer"><Download size={16}/> CV / Resume</a>
    </aside>
    <div className="fc-dossier-body" key={section}>
      <p className="fc-kicker">ATHARVA KATHE / {sections.find(s=>s.id===section)?.title}</p>
      {section==="profile"&&<>
        <div className="fc-profile-hero"><div className="fc-profile-content"><p className="fc-kicker">ATHARVA KATHE · CLASS OF 2028</p><h1>Engineering a<br/><em>better game.</em></h1><p className="fc-lead">{about.role}</p></div><div className="fc-profile-kit" aria-hidden><ClubMark/><span>07</span></div></div>
        <p className="fc-copy">{about.bio}</p>
        <div className="fc-stat-strip"><div><b>8.51</b><span>CGPA / 10</span></div><div><b>2028</b><span>Graduation</span></div><div><b>Pune</b><span>India</span></div></div>
        <h2>Highlights</h2><ul className="fc-bullets">{about.highlights.map(h=><li key={h}>{h}</li>)}</ul>
        <div className="fc-actions"><button className="fc-button fc-button-gold" onClick={()=>onSection("projects")}>Explore projects <ArrowRight size={17}/></button><button className="fc-button" onClick={()=>onSection("contact")}>Get in touch</button></div>
        <CareerCollection progress={progress} onSection={onSection}/>
      </>}
      {section==="skills"&&<><h1>Technical skills.</h1><p className="fc-copy">Programming, infrastructure and software engineering fundamentals.</p><div className="fc-skill-list">{skills.map(skill=><span key={skill.id}>{skill.name}</span>)}</div></>}
      {section==="projects"&&<><h1>Project highlights.</h1><div className="fc-project-grid">{projects.map((p,i)=><article key={p.id} className="fc-project">
        <div className="fc-project-image">{projectImages[i]&&<Image src={projectImages[i]} alt={`Screenshot of ${p.title}`} fill sizes="(max-width: 700px) 90vw, 45vw" style={{objectFit:"cover"}}/>}</div>
        <div className="fc-project-info"><h2>{p.title}</h2><p>{p.description}</p><p>{p.longDescription}</p><div className="fc-skill-list">{p.tech.map(t=><span key={t}>{t}</span>)}</div><a href={p.demo} target="_blank" rel="noreferrer" className="fc-link">Visit live project <ExternalLink size={15}/></a></div>
      </article>)}</div></>}
      {section==="experience"&&<><h1>Career & education.</h1>{experience.map(e=><article className="fc-entry" key={e.id}><p className="fc-kicker">{e.period}</p><h2>{e.role}</h2><p className="fc-lead">{e.company}</p><p>{e.description}</p><ul className="fc-bullets">{e.highlights.map(h=><li key={h}>{h}</li>)}</ul></article>)}<h2>Timeline</h2>{timeline.map(t=><article className="fc-entry" key={t.id}><p className="fc-kicker">{t.year}</p><h3>{t.title}</h3><p>{t.description}</p></article>)}</>}
      {section==="awards"&&<CertificateCabinet/>}
      {section==="contact"&&<><h1>Let&apos;s work<br/>together.</h1><p className="fc-copy">Open to software engineering, infrastructure and cloud opportunities, internships and open-source collaborations.</p><p className="fc-lead">{about.location}</p><div className="fc-contact-links"><a href={`mailto:${about.email}`} className="fc-button fc-button-gold">{about.email} <ArrowRight size={18}/></a>{siteConfig.socials.map(s=><a key={s.label} href={s.href} className="fc-button" target="_blank" rel="noreferrer">{s.label} <ExternalLink size={17}/></a>)}</div><Link className="fc-link" href="/contact">Contact page <ArrowRight size={15}/></Link></>}
    </div>
  </div>;
}

class GraphicsBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export function FootballCareerGame({onMilestoneComplete,onMilestoneContinue,onGraphicsQualityChange,embedded=false,routePath="/matchday",graphicsHigh,onGraphicsReady}:{onMilestoneComplete?:()=>void;onMilestoneContinue?:()=>void;onGraphicsQualityChange?:(high:boolean)=>void;embedded?:boolean;routePath?:string;graphicsHigh?:boolean;onGraphicsReady?:()=>void}={}) {
  const [stage,setStage]=useState<Stage>("match");
  const [section,setSection]=useState<Section>("profile");
  const [aim,setAim]=useState<Target>({x:2.35,y:1.58});
  const [power,setPower]=useState(76);
  const [shot,setShot]=useState<Shot|null>(null);
  const [result,setResult]=useState<Outcome|null>(null);
  const [attempts,setAttempts]=useState<Outcome[]>([]);
  const [careerGoals,setCareerGoals]=useState(0);
  const [best,setBest]=useState(0);
  const [showHelp,setShowHelp]=useState(false);
  const [savedLoaded,setSavedLoaded]=useState(false);
  const [ready,setReady]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [localHigh,setHigh]=useState(true);
  const high=graphicsHigh??localHigh;
  const [fullscreen,setFullscreen]=useState(false);
  const shell=useRef<HTMLElement>(null),matchRoot=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    try{const saved=localStorage.getItem("ak-matchday-quality");setHigh(saved?saved==="ultra":!window.matchMedia("(max-width: 760px)").matches);}catch{/* Optional preference */}
    const change=()=>setFullscreen(Boolean(document.fullscreenElement));document.addEventListener("fullscreenchange",change);
    return()=>document.removeEventListener("fullscreenchange",change);
  },[]);
  const toggleQuality=()=>setHigh(v=>{try{localStorage.setItem("ak-matchday-quality",v?"balanced":"ultra");}catch{/* Optional preference */}return !v;});
  const toggleFullscreen=()=>{if(document.fullscreenElement){void document.exitFullscreen().catch(()=>{});}else{void shell.current?.requestFullscreen?.().catch(()=>{});}};
  const serial=useRef(0);
  const resolved=useRef<number|null>(null);
  const pendingShot=useRef(false);
  const score=attempts.filter(a=>a==="GOAL").length;
  const reward=Math.min(rewards.length,careerGoals);
  const lastReward=result==="GOAL"&&careerGoals>0&&careerGoals<=rewards.length?rewards[careerGoals-1]:null;
  const busy=shot!==null&&result===null;
  const onReady=useCallback(()=>{setLoaded(true);onGraphicsReady?.();},[onGraphicsReady]);
  useEffect(()=>{
    const readLocation=()=>{
      const params=new URLSearchParams(window.location.search);
      const next=params.get("view")==="portfolio"?"portfolio":"match";
      const id=sections.find(s=>s.id===params.get("section"))?.id??"profile";
      setStage(next);setSection(id);setShot(null);setResult(null);setAttempts([]);setShowHelp(false);pendingShot.current=false;setLoaded(false);
    };
    readLocation();window.addEventListener("popstate",readLocation);
    try{const stored=JSON.parse(localStorage.getItem("ak-matchday-v2")??"null");if(stored){setCareerGoals(Math.max(0,Number(stored.goals)||0));setBest(Math.max(0,Number(stored.penalty)||0));}}catch{/* Private browsing can disable storage. */}
    setSavedLoaded(true);setReady(true);
    return ()=>window.removeEventListener("popstate",readLocation);
  },[]);
  useEffect(()=>{
    if(!savedLoaded)return;
    try{const old=JSON.parse(localStorage.getItem("ak-matchday-v2")??"{}");localStorage.setItem("ak-matchday-v2",JSON.stringify({...old,goals:careerGoals,penalty:best}));}catch{/* Optional persistence. */}
  },[careerGoals,best,savedLoaded]);
  const startRound=useCallback(()=>{
    pendingShot.current=false;setShot(null);setResult(null);setAttempts([]);setAim({x:2.35,y:1.58});setPower(76);setShowHelp(false);
  },[]);
  const shoot=useCallback(()=>{
    if(stage!=="match"||!loaded||pendingShot.current||shot||attempts.length>=5||showHelp)return;
    pendingShot.current=true;setResult(null);setShot({id:++serial.current,target:{...aim},power});
  },[stage,loaded,shot,aim,power,attempts.length,showHelp]);
  const onResult=useCallback((outcome:Outcome)=>{
    if(!shot||resolved.current===shot.id)return;
    resolved.current=shot.id;pendingShot.current=false;
    setResult(outcome);setAttempts(previous=>[...previous,outcome]);
    if(outcome==="GOAL"){setCareerGoals(g=>g+1);setBest(b=>Math.max(b,score+1));if(score===2)onMilestoneComplete?.();}
  },[shot,score,onMilestoneComplete]);
  const nextKick=useCallback(()=>{
    if(attempts.length>=5){startRound();return;}
    setResult(null);setShot(null);
  },[attempts.length,startRound]);
  const advanceMilestone=Boolean(embedded&&score>=3&&onMilestoneContinue);
  const advance=advanceMilestone?onMilestoneContinue!:nextKick;
  const continueLabel=advanceMilestone?"Continue to Free Kick":attempts.length>=5?"Retry challenge":"Next kick";
  const openPortfolio=(id:Section="profile")=>{
    if(embedded){window.location.assign(portfolioHref(id));return;}
    if(stage==="portfolio"&&section===id)return;
    if(stage==="match"){pendingShot.current=false;setShot(null);setResult(null);setLoaded(false);}
    setSection(id);setStage("portfolio");setShowHelp(false);
    if(!embedded)window.history.pushState(null,"",`${routePath}?view=portfolio&section=${id}`);
  };
  const play=()=>{
    if(stage==="match")return;
    setStage("match");setLoaded(false);startRound();if(!embedded)window.history.pushState(null,"",`${routePath}?view=play`);
  };
  useEffect(()=>{
    const handle=(e:KeyboardEvent)=>{
      if(stage!=="match"||showHelp)return;
      const input=matchKeyboard(e,matchRoot.current);if(!input)return;
      if(input.shoot){e.preventDefault();if(result)advance();else shoot();return;}
      if(shot||!input.movement)return;
      const steps:Record<string,[number,number]>={ArrowLeft:[-.19,0],ArrowRight:[.19,0],ArrowUp:[0,.13],ArrowDown:[0,-.13]};
      const step=steps[e.key];if(step){e.preventDefault();setAim(a=>({x:Math.max(-4.05,Math.min(4.05,a.x+step[0])),y:Math.max(.18,Math.min(2.85,a.y+step[1]))}));}
    };
    window.addEventListener("keydown",handle);return()=>window.removeEventListener("keydown",handle);
  },[stage,showHelp,shot,result,shoot,advance]);
  const fallback=<div className="fc-no-webgl"><h2>3D graphics are unavailable on this device.</h2><p>You can still browse the full portfolio.</p><button className="fc-button fc-button-gold" onClick={()=>openPortfolio()}>Read portfolio <ArrowRight size={18}/></button></div>;
  return <section ref={shell} className={`fc-shell ${stage==="match"?"fc-match-shell":"fc-portfolio-shell"}`} aria-label="Atharva Kathe interactive football portfolio">
    <header className="fc-top">
      <Link href="/" className="fc-brand" aria-label="Atharva Kathe home"><ClubMark small/><div><b>ATHARVA KATHE</b><span>FOOTBALL PORTFOLIO</span></div></Link>
      <nav className="fc-top-nav" aria-label="Main navigation">
        <Link href="/">Home</Link>
        <button className={stage==="match"?"active":""} onClick={play}>Penalty challenge</button>
        <button className={stage==="portfolio"&&section!=="awards"?"active":""} onClick={()=>openPortfolio()}>Portfolio</button>
        <button className={stage==="portfolio"&&section==="awards"?"active":""} onClick={()=>openPortfolio("awards")}>Trophy cabinet</button>
      </nav>
      <a className="fc-cv" href="/resume/Atharva_RESUME.pdf" target="_blank" rel="noreferrer"><Download size={16}/> <span>Resume</span></a>
    </header>
    {stage==="portfolio"&&<Portfolio section={section} onSection={openPortfolio} progress={reward}/>}
    {stage==="match"&&<div ref={matchRoot} onPointerDownCapture={e=>markMatchPointer(e.target)} onBlurCapture={e=>clearMatchPointer(e.target)} className="fc-match">
      <div className="fc-world">
        {ready&&<GraphicsBoundary fallback={fallback}><Canvas shadows dpr={high?[1.15,2]:[1,1.25]} camera={{position:[1.9,2.05,17.25],fov:46,near:.05,far:180}} gl={{antialias:false,powerPreference:"high-performance"}} fallback={fallback}><Suspense fallback={null}><MatchWorld high={high} shot={shot} target={aim} onAim={setAim} onResult={onResult} onReady={onReady}/></Suspense><AdaptiveDpr high={high}/></Canvas></GraphicsBoundary>}
      </div>
      {!loaded&&<div className="fc-loading" role="status"><span className="fc-spinner"/><b>Preparing the stadium</b><button className="fc-link" onClick={()=>openPortfolio()}>Browse portfolio instead <ArrowRight size={15}/></button></div>}
      <div className="fc-match-shade" aria-hidden/>
      <div className="fc-scorebar">
        <div className="fc-score"><div className="fc-score-title"><ClubMark small/><div><strong>KATHE <span>7</span></strong><small>PENALTY CHALLENGE</small></div></div><b className="fc-score-number">{score}<span>/5</span></b></div>
        <div className="fc-attempts" aria-label={`${attempts.length} of 5 attempts completed`}>{Array.from({length:5},(_,i)=><i key={i} className={attempts[i]==="GOAL"?"scored":attempts[i]?"missed":i===attempts.length?"current":""}>{attempts[i]==="GOAL"?"✓":attempts[i]?"×":i+1}</i>)}</div>
      </div>
      <div className="fc-match-side"><p>Personal best {best}/5</p><button className="fc-help" onClick={()=>setShowHelp(v=>!v)}><CircleHelp size={17}/> How to play</button><div className="fc-render-controls"><button title="Graphics quality" aria-label="Toggle graphics quality" onClick={onGraphicsQualityChange?()=>onGraphicsQualityChange(!high):toggleQuality} disabled={busy}>{high?"Ultra":"Balanced"}</button><button title={fullscreen?"Exit fullscreen":"Enter fullscreen"} aria-label={fullscreen?"Exit fullscreen":"Enter fullscreen"} onClick={toggleFullscreen}>{fullscreen?<Minimize size={15}/>:<Maximize size={15}/>}</button></div></div>
      <div className="fc-match-status" aria-live="polite">
        {busy?<span>SHOT IN PLAY</span>:result?<span className={result==="GOAL"?"goal":""}>{result==="GOAL"?"GOAL!":result==="POST"?"OFF THE POST":result==="SAVED"?"SAVED":"OFF TARGET"}</span>:loaded?<span><Crosshair size={15}/> TAP THE NET TO AIM</span>:null}

        {result==="GOAL"&&careerGoals>rewards.length&&<p>Complete collection · All career rewards unlocked</p>}
        {result&&attempts.length===5&&<p>Round complete · {score} of 5 scored</p>}
      </div>
      {lastReward&&<RewardReveal key={careerGoals} item={lastReward} index={careerGoals} onOpen={()=>openPortfolio(lastReward.section)} onContinue={advance} continueLabel={continueLabel} milestone={advanceMilestone}/>}
      {result&&!lastReward&&<MatchResultDialog title={result==="GOAL"?"GOAL!":result==="SAVED"?"SAVED":result==="POST"?"OFF THE POST":"OFF TARGET"} description={advanceMilestone?"Penalty Master complete. Free Kick Specialist is unlocked.":result==="GOAL"?"Great finish. Keep scoring to complete the challenge.":"Adjust your aim and power for the next kick."} success={result==="GOAL"} complete={advanceMilestone} score={`${score} / 5`} primaryLabel={continueLabel} onPrimary={advance}/>}
      <div className="fc-match-controls">
        <div className="fc-controls-left">
          <div className="fc-control-heading"><span><Crosshair size={16}/> AIM</span><small>Click net or use arrows</small></div>
          <div className="fc-aim-buttons" data-match-aim aria-label="Aim controls">
            <button disabled={!!shot||!loaded} aria-label="Aim left" onClick={()=>setAim(a=>({...a,x:Math.max(-4.05,a.x-.35)}))}>←</button>
            <button disabled={!!shot||!loaded} aria-label="Aim up" onClick={()=>setAim(a=>({...a,y:Math.min(2.85,a.y+.24)}))}>↑</button>
            <button disabled={!!shot||!loaded} aria-label="Aim down" onClick={()=>setAim(a=>({...a,y:Math.max(.18,a.y-.24)}))}>↓</button>
            <button disabled={!!shot||!loaded} aria-label="Aim right" onClick={()=>setAim(a=>({...a,x:Math.min(4.05,a.x+.35)}))}>→</button>
          </div>
        </div>
        <div className="fc-power-panel" data-match-aim><label htmlFor="shot-power">POWER <b>{power}%</b></label><input id="shot-power" type="range" min="20" max="100" value={power} disabled={!!shot||!loaded} onChange={e=>setPower(Number(e.target.value))}/><small>High power reduces accuracy</small></div>
        <div className="fc-shoot-panel" data-match-action><button aria-keyshortcuts="Space F" className="fc-button fc-shoot-button" disabled={busy||!loaded} onClick={result?advance:shoot}>{busy?"IN PLAY":result?attempts.length===5?<><RotateCcw size={19}/> Retry</>:<>Next kick <ArrowRight size={18}/></>:<><Goal size={21}/> SHOOT</>}</button><small className="fc-key-hint"><kbd>Space</kbd><span>or</span><kbd>F</kbd><span>{result?"Continue":"Shoot"}</span></small></div>
      </div>
      <button onClick={()=>openPortfolio(lastReward?.section??"profile")} className="fc-progress"><Trophy size={16}/> <span>{reward}/{rewards.length} career cards · View portfolio</span><ArrowRight size={15}/></button>
      {showHelp&&<div className="fc-help-backdrop"><div className="fc-help-dialog" role="dialog" aria-modal="true" aria-label="How to play"><h2>Penalty challenge</h2><ul><li>Click or tap inside the goal to aim, or use arrow keys.</li><li>Set power and press Shoot, Space or F. Very high power reduces accuracy.</li><li>Score as many goals as you can in five attempts.</li><li>Each goal unlocks one new career reward that appears immediately. The full portfolio is always available.</li></ul><button className="fc-button fc-button-gold" onClick={()=>setShowHelp(false)}>Continue <ArrowRight size={16}/></button><button className="fc-link" onClick={()=>openPortfolio()}>View portfolio instead</button></div></div>}
    </div>}
  </section>;
}

