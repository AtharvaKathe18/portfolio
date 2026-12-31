"use client";
import {useEffect,useRef} from "react";
import Image from "next/image";
import {X,ArrowUpRight,Download,Maximize,CheckCircle2} from "lucide-react";
import {profile,trophies,lockers,skillNames,languageNames,contributions,prRecord,certificateArchive,type SceneId} from "./content";
export default function DetailPanel({scene,id,onClose}:{scene:SceneId;id:string;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),preview=useRef<HTMLDivElement>(null);
 useEffect(()=>{const node=dialog.current;node?.showModal();return()=>{if(node?.open)node.close()}},[]);
 const trophy=trophies.find(t=>t.id===id),project=lockers.find(p=>p.id===id);
 const title=trophy?.title??project?.title??({identity:profile.name,languages:"Programming languages",systems:"Systems & infrastructure",education:"Education",opensource:"Open-source experience",resume:"Resume",github:"GitHub",linkedin:"LinkedIn",contact:"Contact"} as Record<string,string>)[id]??"Portfolio";
 return <dialog ref={dialog} className="xi-dialog" aria-labelledby="xi-detail-title" onCancel={e=>{e.preventDefault();onClose()}}>
 <header><span>{scene==="museum"?<><CheckCircle2 size={15}/> ACHIEVEMENT DISCOVERED</>:scene==="locker"?"PROJECT LOCKER":"PLAYER DOSSIER"}</span><button aria-label="Close details" onClick={onClose}><X size={22}/></button></header>
 <div className="xi-dialog-body"><h2 id="xi-detail-title">{title}</h2>
 {trophy&&<><p>{trophy.description}</p>{(trophy.issuer||trophy.date)&&<div className="xi-meta">{trophy.issuer&&<span>{trophy.issuer}</span>}{trophy.date&&<span>{trophy.date}</span>}</div>}{trophy.preview&&<div ref={preview} className="xi-certificate-preview"><Image src={trophy.preview} alt={trophy.title+" certificate"} fill sizes="(max-width: 650px) 90vw, 500px" style={{objectFit:"contain"}}/></div>}{trophy.pdf&&<div className="xi-link-row"><a href={trophy.pdf} target="_blank" rel="noreferrer"><Maximize size={17}/> View full PDF</a><a href={trophy.pdf} download><Download size={17}/> Download</a></div>}{trophy.id==="ach-3"&&<a href={certificateArchive} target="_blank" rel="noreferrer">View certificate archive <ArrowUpRight size={15}/></a>}{trophy.verification&&<a href={trophy.verification} target="_blank" rel="noreferrer">Verify credential <ArrowUpRight size={15}/></a>}</>}
 {project&&<>{project.status&&<div className="xi-meta"><span>{project.status}</span></div>}<p>{project.description}</p>
 <div className="xi-link-row xi-project-links">{project.demo&&<a href={project.demo} target="_blank" rel="noreferrer">{project.demoLabel??"Open live project"} <ArrowUpRight size={16}/></a>}{project.repo&&<a href={project.repo} target="_blank" rel="noreferrer">{project.repoLabel??"View repository"} <ArrowUpRight size={16}/></a>}</div>
 {project.image&&<figure className="xi-project-figure"><a className="xi-project-preview" href={project.image} target="_blank" rel="noreferrer" aria-label={`View full screenshot of ${project.title}`}><Image src={project.image} alt={project.imageCaption??project.title+" screenshot"} fill sizes="(max-width: 600px) 85vw, 500px" style={{objectFit:"contain"}} unoptimized/><span className="xi-project-expand"><Maximize size={15}/> Full screenshot</span></a>{project.imageCaption&&<figcaption>{project.imageCaption}</figcaption>}</figure>}
 <h3>Technologies</h3><div className="xi-tags">{project.tech.map(t=><span key={t}>{t}</span>)}</div><h3>Architecture</h3><p className="xi-architecture">{project.architecture}</p><h3>Contribution</h3><p>{project.contribution}</p></>}
 {id==="identity"&&<><p>{profile.degree} · Class of {profile.graduation}</p><p>{profile.bio}</p><div className="xi-tags">{profile.interests.map(t=><span key={t}>{t}</span>)}</div></>}
 {id==="languages"&&<div className="xi-tags">{languageNames.map(t=><span key={t}>{t}</span>)}</div>}
 {id==="systems"&&<div className="xi-tags">{skillNames.filter(t=>!languageNames.includes(t)).map(t=><span key={t}>{t}</span>)}</div>}
 {id==="education"&&<><p>{profile.degree}</p><p>{profile.highlights[0]}</p></>}
 {id==="opensource"&&<a href={prRecord} target="_blank" rel="noreferrer">View complete PR record <ArrowUpRight size={15}/></a>}
 {id==="opensource"&&contributions.map(e=><article key={e.id}><h3>{e.role} · {e.company}</h3><p>{e.description}</p><ul>{e.highlights.map(t=><li key={t}>{t}</li>)}</ul></article>)}
 {id==="resume"&&<><p>Download the latest resume available in this portfolio.</p><div className="xi-link-row"><a href={profile.resume} target="_blank" rel="noreferrer">Read resume <ArrowUpRight size={17}/></a><a href={profile.resume} download><Download size={17}/> Download</a></div></>}
 {(id==="github"||id==="linkedin")&&<div className="xi-link-row">{profile.socials.filter(s=>s.label.toLowerCase()===id).map(s=><a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label} <ArrowUpRight size={17}/></a>)}</div>}
 {id==="contact"&&<><p>Open to software engineering, cloud infrastructure and internship opportunities.</p><p>{profile.location}</p><div className="xi-link-row"><a href={`mailto:${profile.email}`}>{profile.email}</a></div></>}
 </div></dialog>
}
