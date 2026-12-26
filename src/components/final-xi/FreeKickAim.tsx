"use client";
import {useMemo} from "react";
import {Crosshair,MoveUp,Wind} from "lucide-react";
import {freeKickOrigin,previewFreeKick,targetFreeKick,goalWidth,goalHeight,type ShotSettings} from "./challenge-physics";
const presets=[["Top left",-2.9,1.95],["Top centre",0,1.95],["Top right",2.9,1.95],["Low left",-2.9,.6],["Low centre",0,.6],["Low right",2.9,.6]] as const;
const clamp=(v:number)=>Math.max(1,Math.min(99,v));
export default function FreeKickAim({attempt,settings,disabled,onChange}:{attempt:number;settings:ShotSettings;disabled:boolean;onChange:(s:ShotSettings)=>void}){
 const origin=useMemo(()=>freeKickOrigin(attempt),[attempt]),p=useMemo(()=>previewFreeKick(origin,settings),[origin,settings]);
 const label=p.ground?"Lands before goal":p.wallRisk?"Wall in projected path":p.onTarget?"Projected on target":"Projected outside goal";
 return <section className="xi-aim-panel" aria-label="Free kick targeting">
 <header><Crosshair size={20}/><div><strong>Goal target</strong><small>{origin.z.toFixed(1)} m · Select a zone</small></div></header>
 <div className="xi-aim-goal" data-match-aim aria-label="Choose a goal target">{presets.map(([name,x,y])=><button type="button" aria-label={"Aim "+name.toLowerCase()} key={name} disabled={disabled} onClick={()=>onChange(targetFreeKick(origin,settings,x,y))}><span>{name}</span></button>)}
 {p.goal&&<span className={`xi-goal-marker ${p.onTarget&&!p.wallRisk?"on-target":"off-target"}`} style={{left:clamp((p.goal.x/goalWidth+.5)*100)+"%",top:clamp((1-p.goal.y/goalHeight)*100)+"%"}} aria-hidden="true"><Crosshair size={26}/></span>}
 </div>
 <div className={`xi-aim-feedback ${p.onTarget&&!p.wallRisk?"good":"warn"}`} role="status"><span/>{label}</div>
 <p className="xi-aim-hint">{p.ground?"Increase elevation or power.":p.wallRisk?"Add elevation or curve to clear the wall.":!p.onTarget?"Change elevation or aim to hit inside the posts.":"Aim estimate only; the goalkeeper can still save it."}</p>
 <div className="xi-aim-readings"><span><MoveUp size={15}/> {settings.elevation}°</span><span><Wind size={15}/> {settings.curve===0?"No curve":settings.curve>0?"Right curve":"Left curve"}</span></div>
 </section>
}
