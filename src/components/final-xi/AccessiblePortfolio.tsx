import Link from "next/link";
import Image from "next/image";
import {ArrowRight,ArrowUpRight,BookOpen,Braces,Cloud,Code2,Database,Download,GitBranch,GitPullRequest,GraduationCap,Mail,MapPin,Server,ShieldCheck,Terminal,Trophy,BriefcaseBusiness,UserRound} from "lucide-react";
import {profile,trophies,lockers,skillNames,contributions} from "./content";
import PortfolioMotion from "./PortfolioMotion";
import CertificateGallery from "./CertificateGallery";
import "./accessible-portfolio.css";
import {portfolioHref,type PortfolioPageId} from "./portfolio-routes";

const skillGroups=[
 {title:"Programming",icon:Code2,names:["C++","Java","Python","JavaScript","Data Structures & Algorithms","Object-Oriented Programming"]},
 {title:"Cloud & infrastructure",icon:Cloud,names:["AWS (EC2, S3, IAM)","Docker","Docker Compose","Linux","Nginx","Bash","Terraform (learning)","Kubernetes (learning)"]},
 {title:"Backend & data",icon:Database,names:["Node.js","Express.js","REST APIs","JWT","API Design","MongoDB","MySQL","PostgreSQL","SQL"]},
 {title:"Engineering foundations",icon:Terminal,names:["Git","GitHub","GitHub Actions","CI/CD","Operating Systems","DBMS","Computer Networks","HTTP"]},
];
const nav: {id:PortfolioPageId; label:string}[] = [
 {id:"profile",label:"About"},
 {id:"projects",label:"Projects"},
 {id:"skills",label:"Skills"},
 {id:"experience",label:"Experience"},
 {id:"certifications",label:"Certifications"},
 {id:"contact",label:"Contact"},
];
const overview = [
 {id:"projects",title:"Projects",description:"Software projects, architecture, contributions and live demos.",icon:Braces},
 {id:"skills",title:"Technical skills",description:"Programming, cloud infrastructure, backend and computer science.",icon:Code2},
 {id:"experience",title:"Experience & education",description:"Open-source contributions and academic background.",icon:BriefcaseBusiness},
 {id:"certifications",title:"Certifications",description:"Original certificates, achievements and downloadable documents.",icon:ShieldCheck},
 {id:"contact",title:"Contact",description:"Resume, professional profiles and internship enquiries.",icon:Mail},
] as const;

function ProfilePage(){
 return <>
 <section className="ap-hero" id="profile">
 <div className="ap-hero-copy"><p className="ap-kicker"><span className="ap-available"/> Open to internship opportunities</p><h1>Atharva<span> Kathe.</span></h1><p className="ap-hero-role">Software engineering <span>·</span> Cloud infrastructure <span>·</span> Open source</p><p className="ap-intro">{profile.bio}</p><div className="ap-actions"><Link className="ap-primary" href="/portfolio/projects">View projects <ArrowRight size={19}/></Link><a className="ap-outline" href={profile.resume} download>Download resume <Download size={17}/></a></div><div className="ap-socials">{profile.socials.map(s=><a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}<ArrowUpRight size={14}/></a>)}<a href={"mailto:"+profile.email}>Email <Mail size={14}/></a><Link href="/journey">Interactive stadium <ArrowUpRight size={14}/></Link></div></div>
 <aside className="ap-hero-card" aria-label="Education and professional focus"><div className="ap-hero-card-top"><div className="ap-mark"><Server size={26}/></div><span>PCU / B.TECH</span></div><p className="ap-hero-card-label">Computer Science & Engineering</p><div className="ap-grad">{profile.graduation}<span>Expected graduation</span></div><div className="ap-divider"/><div className="ap-hero-facts"><span><MapPin size={17}/> Pune, Maharashtra, India</span><span><GraduationCap size={18}/> Pimpri Chinchwad University</span><span><GitBranch size={18}/> Open-source contributor</span></div><div className="ap-focus"><span>Current focus</span><strong>C++ · Cloud · Distributed Systems</strong></div></aside>
 </section>
 <section className="ap-overview" aria-labelledby="ap-overview-heading">
  <h2 id="ap-overview-heading">Explore my portfolio</h2>
  <div className="ap-overview-grid">{overview.map(item=><Link className="ap-card ap-overview-card" href={portfolioHref(item.id)} key={item.id} data-reveal><item.icon size={24} strokeWidth={1.7}/><div><h3>{item.title}</h3><p>{item.description}</p></div><ArrowUpRight size={18} className="ap-overview-arrow"/></Link>)}</div>
 </section>
 <section className="ap-profile-highlights" aria-labelledby="ap-highlights-heading"><h2 id="ap-highlights-heading">Highlights</h2><ul>{profile.highlights.map(highlight=><li key={highlight}>{highlight}</li>)}</ul></section>
 </>;
}

function ProjectsPage(){
 const projectIcons=[Braces,Database,ShieldCheck,GitPullRequest];
 return (
 <section className="ap-section" id="projects"><div className="ap-section-heading" data-reveal><div><h1>Engineering projects</h1></div><p>Explore the systems, implementation and contributions behind each project.</p></div>
 <div className="ap-project-grid">{lockers.map((p,i)=>{const Icon=projectIcons[i%projectIcons.length];return <article className="ap-project ap-card" key={p.id} data-reveal>
 {p.image?<div className="ap-project-image"><Image src={p.image} alt={p.title+" application screenshot"} fill sizes="(max-width: 700px) 92vw, (max-width: 1250px) 46vw, 560px" style={{objectFit:"contain"}}/></div>:<div className="ap-project-image ap-project-technical"><div className="ap-tech-pattern"/><div className="ap-project-emblem"><Icon size={43} strokeWidth={1.45}/></div><span>{p.id==="ai-qa"?"Work in progress":"Open-source contribution"}</span><div className="ap-tech-line">{p.tech.slice(0,3).map(t=><b key={t}>{t}</b>)}</div></div>}
 <div className="ap-project-body"><h2>{p.title}</h2><p>{p.description}</p><div className="ap-tags">{p.tech.map(t=><span key={t}>{t}</span>)}</div><details className="ap-project-details"><summary>Implementation & architecture <span aria-hidden>+</span></summary><p>{p.contribution}</p><div className="ap-architecture"><Terminal size={15}/><span>{p.architecture}</span></div></details><div className="ap-project-actions">{p.repo&&<a className="ap-outline" href={p.repo} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={16}/></a>}{p.demo&&<a className="ap-primary" href={p.demo} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={16}/></a>}</div></div>
 </article>;})}</div></section>
 );
}

function SkillsPage(){
 return (
 <section className="ap-section" id="skills"><div className="ap-section-heading" data-reveal><div><h1>Skills &amp; foundations</h1></div><p>Tools and technologies I work with and actively learn.</p></div><div className="ap-skill-grid">{skillGroups.map(g=><article className="ap-card ap-skill" data-reveal key={g.title}><g.icon className="ap-card-icon" size={27}/><h2>{g.title}</h2><div className="ap-tags">{g.names.filter(n=>skillNames.includes(n)).map(n=><span key={n}>{n}</span>)}</div></article>)}</div></section>
 );
}

function ExperiencePage(){
 return (
 <section className="ap-section" id="experience"><div className="ap-section-heading" data-reveal><div><h1>Experience &amp; education</h1></div></div><div className="ap-experience-grid">{contributions.map(e=><article className="ap-card ap-experience" key={e.id} data-reveal><div className="ap-card-icon"><GitPullRequest size={25}/></div><span className="ap-small">{e.period}</span><h2>{e.role}</h2><p className="ap-accent">{e.company}</p><p>{e.description}</p><ul>{e.highlights.map(t=><li key={t}>{t}</li>)}</ul></article>)}<article className="ap-card ap-experience" data-reveal><div className="ap-card-icon"><GraduationCap size={27}/></div><span className="ap-small">Expected graduation {profile.graduation}</span><h2>{profile.degree}</h2><p className="ap-accent">Pimpri Chinchwad University</p><p>{profile.location}</p><div className="ap-tags"><span>Computer science</span><span>Engineering fundamentals</span><span>Cloud infrastructure</span></div><a className="ap-text-link" href={profile.resume} download>View full academic details in resume <ArrowRight size={16}/></a></article></div></section>
 );
}

function CertificationsPage(){
 return (
 <section className="ap-section" id="certifications"><div className="ap-section-heading" data-reveal><div><h1>Certificates &amp; achievements</h1></div><p>Explore the original documents, technical learning and recognition.</p></div><CertificateGallery entries={trophies}/></section>
 );
}

function ContactPage(){
 return <section className="ap-section" id="contact">
  <div className="ap-section-heading"><div><h1>Contact</h1></div><p>Open to software engineering, cloud infrastructure and internship opportunities.</p></div>
  <div className="ap-contact-grid">
   <article className="ap-card ap-contact-panel" data-reveal><Mail className="ap-contact-icon" size={26}/><h2>Email</h2><a className="ap-email" href={"mailto:"+profile.email}>{profile.email}</a><p>For internship opportunities and technical collaborations.</p><a className="ap-primary" href={"mailto:"+profile.email}>Send email <ArrowUpRight size={16}/></a></article>
   <article className="ap-card ap-contact-panel" data-reveal><UserRound className="ap-contact-icon" size={26}/><h2>Professional profiles</h2><div className="ap-profile-links">{profile.socials.map(s=><a className="ap-outline" key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}<ArrowUpRight size={16}/></a>)}</div><p><MapPin size={16}/> {profile.location}</p></article>
   <article className="ap-card ap-contact-panel" data-reveal><BookOpen className="ap-contact-icon" size={26}/><h2>Resume</h2><p>Education, engineering projects, technical skills and contributions.</p><a className="ap-primary" href={profile.resume} download><Download size={17}/> Download resume (PDF)</a></article>
  </div>
 </section>;
}

const pageComponents = {profile:ProfilePage,projects:ProjectsPage,skills:SkillsPage,experience:ExperiencePage,certifications:CertificationsPage,contact:ContactPage};

export default function AccessiblePortfolio({page="profile"}:{page?:PortfolioPageId}){
 const Page=pageComponents[page];
 return <div className="ap-shell ap-multipage" id="top">
  <PortfolioMotion key={page}/>
  <a className="ap-skip" href="#main-content">Skip to content</a>
  <header className="ap-header"><div className="ap-header-inner">
   <Link className="ap-brand" href="/portfolio"><span className="ap-monogram">AK</span><span>Atharva Kathe<small>Engineering portfolio</small></span></Link>
   <nav aria-label="Portfolio navigation" className="ap-nav">{nav.map(item=><Link key={item.id} href={portfolioHref(item.id)} aria-current={page===item.id?"page":undefined}>{item.label}</Link>)}</nav>
   <a className="ap-outline ap-header-resume" href={profile.resume} download><Download size={16}/> Resume</a>
  </div></header>
  <div className="ap-container ap-page-container">
   <main className="ap-page-main" id="main-content" tabIndex={-1}><Page/></main>
   <footer className="ap-footer"><span>© {profile.name}</span><Link href="/journey" className="ap-stadium-link"><Trophy size={15}/> Interactive stadium <ArrowUpRight size={14}/></Link><a href="#top">Back to top ↑</a></footer>
  </div>
 </div>;
}
