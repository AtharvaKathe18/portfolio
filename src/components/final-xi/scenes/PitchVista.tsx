"use client";
import {useRef} from "react";
import {Pitch,Stadium,MatchLighting} from "@/components/game/MatchArena";
import {DetailedGoal,DetailedFootball} from "@/components/game/MatchEquipment";
export default function PitchVista({high}:{high:boolean}){
 const impact=useRef<null>(null);
 return <><MatchLighting high={high}/><Pitch high={high} preview/><Stadium/><DetailedGoal impact={impact}/><group position={[0,0,100]} rotation={[0,Math.PI,0]}><DetailedGoal impact={impact}/></group><group position={[0,.11,11]}><DetailedFootball/></group></>;
}
