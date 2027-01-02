"use client";
import {create} from "zustand";
import {persist,createJSONStorage} from "zustand/middleware";
import type {SceneId,MilestoneId} from "./content";
import {awardPortfolioGoal,type PortfolioRewardId} from "./portfolio-rewards";
export type Quality="balanced"|"ultra";
type JourneyState={
 scene:SceneId;visited:SceneId[];discovered:string[];completed:MilestoneId[];earnedRewards:PortfolioRewardId[];quality:Quality;guided:boolean;sound:boolean;
 go:(scene:SceneId)=>void;discover:(id:string)=>void;complete:(id:MilestoneId)=>void;recordGoal:()=>PortfolioRewardId|null;setQuality:(value:Quality)=>void;setGuided:(value:boolean)=>void;setSound:(value:boolean)=>void;
};
export const useJourney=create<JourneyState>()(persist((set,get)=>({
 scene:"bus",visited:["bus"],discovered:[],completed:[],earnedRewards:[],quality:"ultra",guided:true,sound:true,
 go:scene=>set(s=>({scene,visited:[...new Set([...s.visited,scene])]})),
 discover:id=>set(s=>({discovered:[...new Set([...s.discovered,id])]})),
 complete:id=>set(s=>({completed:[...new Set([...s.completed,id])]})),
 recordGoal:()=>{const {reward,earned}=awardPortfolioGoal(get().earnedRewards,"GOAL");if(reward)set({earnedRewards:[...earned]});return reward;},
 setQuality:quality=>set({quality}),setGuided:guided=>set({guided}),setSound:sound=>set({sound}),
}),{name:"the-final-xi-v1",storage:createJSONStorage(()=>localStorage),partialize:s=>({visited:s.visited,discovered:s.discovered,completed:s.completed,earnedRewards:s.earnedRewards,quality:s.quality,guided:s.guided,sound:s.sound})}));
