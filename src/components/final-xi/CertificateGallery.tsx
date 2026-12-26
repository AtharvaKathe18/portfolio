"use client";
import {useMemo,useState} from "react";
import Image from "next/image";
import {ArrowUpRight,Download,FileCheck,Search,Trophy} from "lucide-react";
import type {TrophyEntry} from "./content";
export default function CertificateGallery({entries}:{entries:TrophyEntry[]}){
 const [query,setQuery]=useState(""),[kind,setKind]=useState<"all"|"certificates"|"achievements">("all");
 const matches=useMemo(()=>entries.filter(t=>(kind==="all"||(kind==="certificates"?!!t.pdf:!t.pdf))&&[t.title,t.description,t.issuer,t.date].filter(Boolean).join(" ").toLowerCase().includes(query.trim().toLowerCase())),[entries,query,kind]);
 return <div>
 <div className="ap-gallery-tools"><div className="ap-filters" role="group" aria-label="Filter credentials">{(["all","certificates","achievements"] as const).map(k=><button type="button" key={k} aria-pressed={kind===k} onClick={()=>setKind(k)}>{k==="all"?"All":k==="certificates"?"Certificates":"Achievements"}</button>)}</div><label className="ap-search"><Search size={18}/><input aria-label="Search credentials" placeholder="Search credentials…" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
 <p className="ap-gallery-count" aria-live="polite">{matches.length} {matches.length===1?"item":"items"}</p>
 {matches.length===0?<div className="ap-empty"><Search size={27}/><h3>No matching credentials</h3><p>Try a different search or filter.</p><button className="ap-outline" onClick={()=>{setQuery("");setKind("all")}}>Clear filters</button></div>:<div className="ap-cert-grid">{matches.map(t=><article className="ap-card ap-cert" key={t.id}>{t.preview?<a className="ap-cert-image" href={t.pdf} target="_blank" rel="noreferrer" aria-label={"Open "+t.title+" PDF"}><Image src={t.preview} alt={t.title+" certificate"} fill sizes="(max-width:600px) 90vw, (max-width:1000px) 45vw, 380px" style={{objectFit:"contain"}}/><span><ArrowUpRight size={17}/></span></a>:<div className="ap-cert-medal"><Trophy size={38} strokeWidth={1.45}/></div>}<div className="ap-cert-body"><div className="ap-cert-meta"><span>{t.pdf?<FileCheck size={14}/>:<Trophy size={14}/>} {t.pdf?"Certificate":"Achievement"}</span>{t.date&&<small>{t.date}</small>}</div><h2>{t.title}</h2>{t.issuer&&<p className="ap-accent">{t.issuer}</p>}<p>{t.description}</p>{t.pdf&&<div className="ap-cert-actions"><a href={t.pdf} target="_blank" rel="noreferrer">View PDF <ArrowUpRight size={15}/></a><a href={t.pdf} download aria-label={"Download "+t.title}><Download size={16}/></a></div>}</div></article>)}</div>}
 </div>
}
