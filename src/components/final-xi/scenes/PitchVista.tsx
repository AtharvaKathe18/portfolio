"use client";
import {useRef} from "react";
import {Pitch,Stadium} from "@/components/game/MatchArena";
import {DetailedGoal,DetailedFootball} from "@/components/game/MatchEquipment";
export default function PitchVista({high,connected=false}:{high:boolean;connected?:boolean}){
 const impact=useRef<null>(null);
 return <>{connected&&<><hemisphereLight args={["#e5e8e9","#656c58",.6]}/><directionalLight position={[0,20,50]} intensity={2.35} color="#f8f7f1"/></>}<Pitch high={high} preview/><Stadium/><DetailedGoal impact={impact}/><group position={[0,0,100]} rotation={[0,Math.PI,0]}><DetailedGoal impact={impact}/></group><group position={[0,.11,50]}><DetailedFootball/></group></>;
}
