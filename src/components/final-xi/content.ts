import about from "@/data/about.json";
import skills from "@/data/skills.json";
import experience from "@/data/experience.json";
import achievements from "@/data/achievements.json";
import certificates from "@/data/certificates.json";
import projects from "@/data/projects.json";
import {siteConfig} from "@/data/site";

export const profile={...about,degree:"B.Tech Computer Science and Engineering",graduation:2028,interests:["Software Engineering","C++","Cloud Infrastructure","Distributed Systems"],resume:"/resume/Atharva_RESUME.pdf",socials:siteConfig.socials};
export const skillNames=skills.map(s=>s.name);
export const contributions=experience;
export const route=[
 {id:"bus",name:"Team bus",hint:"Arrive at the stadium"},
 {id:"entrance",name:"Stadium entrance",hint:"Explore the technical displays"},
 {id:"museum",name:"Trophy museum",hint:"Select a trophy to discover its story"},
 {id:"locker",name:"Dressing room",hint:"Open a locker to explore a project"},
 {id:"tunnel",name:"Player tunnel",hint:"Connect with Atharva"},
 {id:"pitch",name:"The pitch",hint:"Take on the football challenges"},
] as const;
export type SceneId=typeof route[number]["id"];
const files=[
 ["cert-1","Introduction to Operating Systems Specialization.pdf","introduction-to-operating-systems-specialization"],
 ["cert-2","Programming with C++.pdf","programming-with-c"],
 ["cert-3","API In Node.js REST APIs.pdf","api-in-node-js-rest-apis"],
 ["cert-4","Linux and SQL.pdf","linux-and-sql"],
 ["cert-5","Networks and Network Security.pdf","networks-and-network-security"],
 ["cert-6","Agile Project Management.pdf","agile-project-management"],
 ["","AWS Generative AI.pdf","aws-generative-ai"],
 ["","Google Cybersecurity Professional Certificate.pdf","google-cybersecurity-professional-certificate"],
 ["","Full-stack Development with Django.pdf","full-stack-development-with-django"],
 ["","Introduction to Computer Vision and Image Processing.pdf","introduction-to-computer-vision-and-image-processing"],
] as const;
export type TrophyEntry={id:string;title:string;description:string;issuer?:string;date?:string;pdf?:string;preview?:string;verification?:string};
export const trophies:TrophyEntry[]=[
 ...files.map(([id,file,preview])=>{const c=certificates.find(x=>x.id===id);return {id:id||preview,title:c?.title??file.replace(".pdf",""),description:c?.description??"Original certificate PDF supplied by Atharva.",issuer:c?.issuer,date:c?.date,pdf:`/certifications/${encodeURIComponent(file)}`,preview:`/certifications/previews/${preview}.webp`};}),
 ...achievements.map(a=>({id:a.id,title:a.title,description:a.description}))
];
export type ProjectEntry={id:string;title:string;description:string;contribution:string;tech:string[];architecture:string;image?:string;repo?:string;demo?:string};
export const lockers:ProjectEntry[]=[
 ...projects.map((p,i)=>({id:p.id,title:p.title,description:p.description,contribution:p.longDescription,tech:p.tech,architecture:i===0?"React application → browser LocalStorage → static hosting on Vercel":"React client → Express REST API / JWT → MongoDB",image:i===0?"/projects/Zylem/Screenshot%202026-08-11%20220840.png":"/projects/Open%20source%20Org%20finder/Screenshot%202026-08-11%20221011.png",demo:p.demo})),
 {id:"ai-qa",title:"AI QA Engineer",description:"Collaborative automated testing project; work in progress.",contribution:"Working on database persistence and retry / flaky-test classification as Person 4. Integration with teammates is ongoing.",tech:["Python","Persistence","Automated testing"],architecture:"Test execution results → persistence layer → retry and flaky-test classification (in development)",repo:"https://github.com/AtharvaKathe18/ai-qa-engineer"},
 {id:"oba",title:"OneBusAway",description:"Open-source transit application contribution.",contribution:"Implemented a dark-theme background correction in the Android app About screen (PR #1470).",tech:["Android","Kotlin","XML","GitHub"],architecture:"Android activity → XML theme resource → user-facing About screen",repo:"https://github.com/OneBusAway/onebusaway-android/pull/1470"}
];
export const milestones=[
 {id:"penalty",name:"Penalty Master",description:"Score three penalties out of five."},
 {id:"freekick",name:"Free Kick Specialist",description:"Score two curved or lifted free kicks past the wall."},
 {id:"breakaway",name:"Breakaway",description:"Dribble into the shooting zone and finish."},
 {id:"final",name:"The Final Moment",description:"Time a first-touch finish from a moving cross."},
] as const;
export type MilestoneId=typeof milestones[number]["id"];
