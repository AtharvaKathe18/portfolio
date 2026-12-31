import about from "@/data/about.json";
import skills from "@/data/skills.json";
import experience from "@/data/experience.json";
import achievements from "@/data/achievements.json";
import certificates from "@/data/certificates.json";
import projects from "@/data/projects.json";
import {siteConfig} from "@/data/site";

export const profile={...about,degree:"B.Tech Computer Science and Engineering",graduation:2028,interests:["Software Engineering","C++","Cloud Infrastructure","Distributed Systems"],cgpa:8.65,resume:"/resume/Atharva_Kathe_Resume.pdf",socials:siteConfig.socials};
export const skillNames=skills.map(s=>s.name);
export const contributions=experience;
export const languageNames=["C++","Java","Python","JavaScript","TypeScript","SQL","Kotlin"];
export const prRecord="https://docs.google.com/document/d/e/2PACX-1vQDnYWLjkXjei6ZM9lLKWIbYGoT4E8IkPaPKEP5g7huGLysxHw46FQPp-x0QKprh4xIuXP-XH7NX3D7/pub";
export const certificateArchive="https://drive.google.com/drive/folders/1-wAZ1fjSWr18pe-wy9z6g0_xBk-CClWf?usp=sharing";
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
export type ProjectEntry={id:string;title:string;description:string;contribution:string;tech:string[];architecture:string;image?:string;repo?:string;demo?:string;status?:string;lockerLabel?:string;imageCaption?:string;demoLabel?:string;repoLabel?:string};
export const lockers:ProjectEntry[]=[
 ...projects.map((p)=>({id:p.id,title:p.title,description:p.description,contribution:p.longDescription,tech:p.tech,architecture:p.id==="project-1"?"React PWA + Kotlin/Compose Android → IndexedDB and offline content packs → authenticated Express sync APIs → PostgreSQL":"React client → Express REST API / JWT → MongoDB",image:p.id==="project-1"?"/projects/previews/zylem.jpg":"/projects/previews/org.jpg",imageCaption:p.id==="project-1"?"Actual offline visual lesson":"Actual organization directory",demo:p.demo,demoLabel:"Open live project",status:"Live demo",lockerLabel:p.id==="project-1"?"ZYLEM":"ORG RECOMMENDER"})),
 {id:"ai-qa",title:"AI QA Engineer — Browser Reliability Lab",description:"Browser test reliability lab with execution history, evidence and retry classification. The public interactive demo is available; live backend deployment is pending.",contribution:"Implemented transactional persistence, retry classification and controlled test fixtures. Recorded execution history, evidence and artifacts. Cross-platform integration suite passed 126 tests each on Ubuntu and Windows.",tech:["Python","SQLite","Playwright","JavaScript","GitHub Actions"],architecture:"Playwright test execution → SQLite transactional storage → retry classification and evidence → browser demo",image:"/projects/previews/qa.jpg",imageCaption:"Actual browser test history with pass, flaky and expected injected failure outcomes",repo:"https://github.com/AtharvaKathe18/ai-qa-engineer-demo",repoLabel:"Demo source",demo:"https://atharvakathe18.github.io/ai-qa-engineer-demo/",demoLabel:"Open browser lab",status:"Interactive demo",lockerLabel:"AI QA ENGINEER"},
 {id:"chronicle-tsdb",title:"Chronicle TSDB — Time-Series Database",description:"A working C++20 time-series storage engine prototype with a public interactive lab for synthetic telemetry ingestion and indexed queries.",contribution:"Implemented durable batch write-ahead logging, indexed time-range queries, compressed immutable segments, retention and WAL reclamation. The hosted lab executes the actual engine using request-local files; it is not a persistent hosted database.",tech:["C++20","Linux","Write-ahead logging","Compression","Sparse indexing"],architecture:"Synthetic workload → C++20 engine → durable WAL → indexed queries and compressed segments",image:"/projects/previews/chronicle.jpg",imageCaption:"Actual C++ engine benchmark and indexed query results (synthetic workload)",demo:"https://chronicle-tsdb-lab.vercel.app/",demoLabel:"Open storage engine lab",status:"Live lab · local prototype",lockerLabel:"CHRONICLE TSDB"},
 {id:"ta-aag",title:"TA-AAG — Trust-Aware Adaptive Approval Gating",description:"A working trust-aware authorization gateway prototype with an interactive public policy sandbox.",contribution:"Implemented trust-based approvals, scoped agent identities, operator review, revocation, SQLite audit and receipts, and local MCP integration. The hosted lab executes controlled synthetic operations; it is not an enterprise authorization service or empirical safety proof.",tech:["Python","SQLite","MCP","Trust scoring","Security research"],architecture:"Synthetic agent request → scope and trust policy → approval decision → controlled execution and audit",image:"/projects/previews/ta-aag.jpg",imageCaption:"Actual policy execution trace and synthetic regression comparison",demo:"https://ta-aag-authorization-lab.vercel.app/",demoLabel:"Open authorization lab",status:"Live lab · research prototype",lockerLabel:"TA-AAG"},
 {id:"final-xi",title:"The Final XI — Interactive 3D Football Portfolio",description:"A browser-based football career-mode experience with interactive stadium scenes and four playable challenges.",contribution:"Built the team bus, stadium displays, project lockers, certificate trophies and milestone-based football gameplay, with a separate accessible professional portfolio.",tech:["Next.js","React","TypeScript","Three.js","React Three Fiber","Zustand"],architecture:"Next.js application → React Three Fiber scene and game systems → Zustand progression → accessible portfolio routes",image:"/projects/previews/final-xi.jpg",imageCaption:"Actual interactive locker selection in photographic fallback mode",repo:"https://github.com/AtharvaKathe18/portfolio",demo:"https://portfolio-rho-kohl-fxiy8t39ve.vercel.app",demoLabel:"Explore stadium",status:"Live site",lockerLabel:"THE FINAL XI"},
 {id:"oba",title:"OneBusAway — Android Contribution",description:"Merged open-source Android transit application contribution.",contribution:"Implemented a theme-aware XML background correction in the About screen (PR #1470, merged February 11, 2026).",tech:["Android","Kotlin","XML","GitHub"],architecture:"Android activity → XML theme resource → user-facing About screen",image:"/projects/previews/oba.jpg",imageCaption:"Actual merged GitHub pull request and the XML change",repo:"https://github.com/OneBusAway/onebusaway-android/pull/1470",repoLabel:"View merged PR",status:"Merged contribution",lockerLabel:"ONEBUSAWAY"}
];
// Every project has its own locker. Keep placement and focus cameras synchronized.
export const lockerSpacing=1.92;
export const lockerX=(index:number)=>(index-(lockers.length-1)/2)*lockerSpacing;
export const milestones=[
 {id:"penalty",name:"Penalty Master",description:"Score three penalties out of five."},
 {id:"freekick",name:"Free Kick Specialist",description:"Score two curved or lifted free kicks past the wall."},
 {id:"breakaway",name:"Breakaway",description:"Dribble into the shooting zone and finish."},
 {id:"final",name:"The Final Moment",description:"Time a first-touch finish from a moving cross."},
] as const;
export type MilestoneId=typeof milestones[number]["id"];
