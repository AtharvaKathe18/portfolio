"use client";
import {useEffect,useRef} from "react";
import {ArrowRight,CheckCircle2,Goal,Shield,Target,Trophy,XCircle} from "lucide-react";
import "./match-result.css";
import PortfolioGoalReward from "./PortfolioGoalReward";
import type {PortfolioRewardId} from "@/components/final-xi/portfolio-rewards";
export default function MatchResultDialog({title,description,success,complete=false,score,primaryLabel,onPrimary,onMenu,reward,allCollected=false}:{title:string;description:string;success:boolean;complete?:boolean;score?:string;primaryLabel:string;onPrimary:()=>void;onMenu?:()=>void;reward?:PortfolioRewardId|null;allCollected?:boolean}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const node=ref.current;if(node&&!node.open)node.showModal();return()=>{if(node?.open)node.close();};},[]);
 const Icon=complete?Trophy:success?Goal:title==="SAVED"?Shield:title==="OFF TARGET"?Target:XCircle;
 return <dialog ref={ref} className={`match-result-dialog ${success?"match-result-success":""}`} aria-labelledby="match-result-title" onCancel={e=>{e.preventDefault();onPrimary();}}>
 <header><span>{complete?<CheckCircle2 size={18}/>:<Icon size={18}/>} {complete?"CHALLENGE COMPLETE":"ATTEMPT RESULT"}</span>{score&&<strong>{score}</strong>}</header>
 <div className="match-result-content"><div className="match-result-medal"><Icon size={58} strokeWidth={1.45}/></div><h2 id="match-result-title">{title}</h2><p>{description}</p></div>
 {success&&<PortfolioGoalReward reward={reward} allCollected={allCollected}/>}
 <div className="match-result-actions"><button className="match-result-primary" onClick={onPrimary} autoFocus>{primaryLabel}<ArrowRight size={21}/></button>{onMenu&&<button className="match-result-secondary" onClick={onMenu}>Challenge selection</button>}</div>
 </dialog>;
}
