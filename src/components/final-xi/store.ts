"use client";
import {create} from "zustand";
import {persist,createJSONStorage} from "zustand/middleware";
import type {SceneId,MilestoneId} from "./content";
export type Quality="balanced"|"ultra";
type JourneyState={
 scene:SceneId;visited:SceneId[];discovered:string[];completed:MilestoneId[];quality:Quality;guided:boolean;
 go:(scene:SceneId)=>void;discover:(id:string)=>void;complete:(id:MilestoneId)=>void;setQuality:(value:Quality)=>void;setGuided:(value:boolean)=>void;
};
export const useJourney=create<JourneyState>()(persist((set)=>({
 scene:"bus",visited:["bus"],discovered:[],completed:[],quality:"ultra",guided:true,
 go:scene=>set(s=>({scene,visited:[...new Set([...s.visited,scene])]})),
 discover:id=>set(s=>({discovered:[...new Set([...s.discovered,id])]})),
 complete:id=>set(s=>({completed:[...new Set([...s.completed,id])]})),
 setQuality:quality=>set({quality}),setGuided:guided=>set({guided}),
}),{name:"the-final-xi-v1",storage:createJSONStorage(()=>localStorage),partialize:s=>({visited:s.visited,discovered:s.discovered,completed:s.completed,quality:s.quality,guided:s.guided})}));
