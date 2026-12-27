import Image from "next/image";
import {ArrowUpRight,BriefcaseBusiness,GraduationCap,Medal,UnlockKeyhole} from "lucide-react";
import {lockers,trophies,contributions,profile} from "@/components/final-xi/content";
import {portfolioHref} from "@/components/final-xi/portfolio-routes";
import {portfolioRewardIds,portfolioRewardTitles,type PortfolioRewardId} from "@/components/final-xi/portfolio-rewards";

export default function PortfolioGoalReward({reward,allCollected=false}:{reward?:PortfolioRewardId|null;allCollected?:boolean}){
 if(!reward)return allCollected?<div className="match-collection-complete"><Medal size={22}/><div><strong>All 3 portfolio sections collected</strong><div className="match-collection-links">{portfolioRewardIds.map(id=><a key={id} href={portfolioHref(id)} target="_blank" rel="noreferrer">{portfolioRewardTitles[id]} <ArrowUpRight size={13}/></a>)}</div></div></div>:null;
 const firstProject=lockers.find(p=>p.image),firstCertificate=trophies.find(t=>t.pdf&&t.preview);
 const Icon=reward==="projects"?BriefcaseBusiness:reward==="certifications"?Medal:GraduationCap;
 const sample=reward==="projects"?firstProject?.image:reward==="certifications"?firstCertificate?.preview:undefined;
 const index=portfolioRewardIds.indexOf(reward)+1;
 return <section className="match-portfolio-reward" aria-label={portfolioRewardTitles[reward]+" unlocked"}>
  <div className="match-reward-label"><span><UnlockKeyhole size={15}/> SECTION UNLOCKED</span><span>{index} / {portfolioRewardIds.length}</span></div>
  <div className="match-reward-content">
   {sample?<div className="match-reward-preview"><Image src={sample} alt={reward==="projects"?firstProject?.title+" screenshot":firstCertificate?.title+" certificate"} fill sizes="140px" style={{objectFit:"contain"}}/></div>:<div className="match-reward-icon"><Icon size={39} strokeWidth={1.5}/></div>}
   <div className="match-reward-copy"><h3>{portfolioRewardTitles[reward]}</h3>{reward==="projects"?<p>{lockers.length} engineering projects, including {firstProject?.title}.</p>:reward==="certifications"?<p>{trophies.filter(t=>t.pdf).length} original certificates, including {firstCertificate?.title}.</p>:<p>{contributions[0]?.company}. {profile.degree} · {profile.graduation}.</p>}</div>
  </div>
  <a className="match-reward-link" href={portfolioHref(reward)} target="_blank" rel="noreferrer">View {portfolioRewardTitles[reward]} <ArrowUpRight size={16}/><span className="match-reward-sr"> (opens in a new tab)</span></a>
 </section>;
}
