import type {Metadata} from "next";
import {FootballCareerGame} from "@/components/game/FootballCareerGame";
export const metadata:Metadata={title:"Matchday & accessible portfolio"};
export default function MatchdayPage(){return <FootballCareerGame routePath="/matchday"/>}
