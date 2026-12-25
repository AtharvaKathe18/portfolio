"use client";
import {Pitch,Stadium,MatchLighting} from "@/components/game/MatchArena";
export default function PitchVista({high}:{high:boolean}){return <><MatchLighting high={high}/><Pitch high={high} preview/><Stadium/></>;}
