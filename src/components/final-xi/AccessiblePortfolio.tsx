import Link from "next/link";
import Image from "next/image";
import {ArrowRight,ArrowUpRight,BookOpen,Braces,Cloud,Code2,Database,Download,GitPullRequest,GraduationCap,Mail,MapPin,Goal,ShieldCheck,Terminal,Trophy,UserRound} from "lucide-react";
import {profile,trophies,lockers,skillNames,contributions,prRecord,certificateArchive} from "./content";
import PortfolioMotion from "./PortfolioMotion";
import PortfolioTheme from "./PortfolioTheme";
import CertificateGallery from "./CertificateGallery";
import "./accessible-portfolio.css";
import {portfolioHref,type PortfolioPageId} from "./portfolio-routes";

const skillGroups=[
 {title:"Programming",icon:Code2,names:["C++","Java","Python","JavaScript","TypeScript","Kotlin","Data Structures & Algorithms","Object-Oriented Programming"]},
 {title:"Cloud & infrastructure",icon:Cloud,names:["AWS (EC2, S3, IAM)","Docker","Docker Compose","Linux","Nginx","Bash","Terraform (learning)","Kubernetes (learning)"]},
 {title:"Backend & data",icon:Database,names:["Node.js","Express.js","REST APIs","JWT","API Design","MongoDB","MySQL","PostgreSQL","SQLite","SQL"]},
 {title:"Engineering foundations",icon:Terminal,names:["Git","GitHub","GitHub Actions","CI/CD","Operating Systems","DBMS","Computer Networks","HTTP"]},
];
const nav: {id:PortfolioPageId; label:string}[] = [
 {id:"profile",label:"Home"},
 {id:"projects",label:"Projects"},
 {id:"skills",label:"Skills"},
 {id:"experience",label:"Experience"},
 {id:"certifications",label:"Certifications"},
 {id:"contact",label:"Contact"},
];
/** Original pitch geometry, used only as a quiet visual detail. */
function PitchLines(){
 return <div className="ap-pitch-lines" aria-hidden="true"><i/><b/><span/><em/></div>;
}
function ProfilePage(){
 const featured=lockers.slice(0,2);
 return <>
  <section className="ap-hero" id="profile">
   <div className="ap-stadium-backdrop" aria-hidden="true"><Image src="/matchday/real-match-photograph.jpg" alt="" fill sizes="100vw" priority style={{objectFit:"cover"}}/></div>
   <div className="ap-hero-copy">
    <p className="ap-matchday-brand"><Goal size={18} aria-hidden="true"/> THE FINAL XI</p>
    <p className="ap-availability"><span className="ap-available"/> Available for internships</p>
    <h1>{profile.name}</h1>
    <p className="ap-hero-role">Computer science engineering student <span>·</span> Software engineering &amp; cloud infrastructure</p>
    <p className="ap-intro">{profile.bio}</p>
    <div className="ap-actions"><Link className="ap-primary" href="/portfolio/projects">Explore projects <ArrowRight size={17}/></Link><a className="ap-outline" href={profile.resume} download><Download size={16}/> Resume</a><Link className="ap-stadium-cta" href="/journey"><Goal size={18}/> Enter the Stadium <ArrowUpRight size={15}/></Link></div>
    <div className="ap-socials">{profile.socials.map(s=><a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}<ArrowUpRight size={14}/></a>)}<Link href="/portfolio/contact">Contact <ArrowRight size={14}/></Link></div>
   </div>
   <aside className="ap-profile-facts" aria-label="Academic and professional background">
    <p className="ap-facts-label">Player profile <span className="ap-profile-crest" aria-hidden="true">AK</span></p>
    <dl>
     <div><dt>Education</dt><dd>B.Tech Computer Science &amp; Engineering</dd><dd className="ap-secondary">Pimpri Chinchwad University</dd></div>
     <div><dt>Graduation</dt><dd>{profile.graduation}</dd><dd className="ap-secondary">{profile.cgpa} / 10 CGPA</dd></div>
     <div><dt>Focus</dt><dd>C++ · Cloud · Distributed Systems</dd></div>
     <div><dt>Location</dt><dd>Pune, Maharashtra, India</dd></div>
    </dl>
   </aside>
  </section>
  <section className="ap-home-section" aria-labelledby="ap-work-heading">
   <div className="ap-home-heading"><h2 id="ap-work-heading"><span className="ap-heading-icon"><Braces size={21}/></span> Selected engineering work</h2><Link className="ap-text-link" href="/portfolio/projects">All projects <ArrowRight size={16}/></Link></div>
   <div className="ap-featured-grid">{featured.map(p=><article className="ap-card ap-featured" key={p.id} data-reveal>
    {p.image&&<Link className="ap-featured-image" href={`/portfolio/projects#${p.id}`}><Image src={p.image} alt={p.imageCaption??p.title+" application screenshot"} fill sizes="(max-width: 700px) 90vw, 460px" style={{objectFit:"contain"}}/></Link>}
    <div><h3>{p.title}</h3><p>{p.description}</p><div className="ap-tags">{p.tech.slice(0,4).map(t=><span key={t}>{t}</span>)}</div><div className="ap-project-actions">{p.demo&&<a className="ap-primary" href={p.demo} target="_blank" rel="noreferrer">{p.demoLabel??"Open live project"} <ArrowUpRight size={15}/></a>}<Link className="ap-text-link" href={`/portfolio/projects#${p.id}`}>Project details <ArrowRight size={15}/></Link></div></div>
   </article>)}</div>
  </section>
  <section className="ap-home-section" aria-labelledby="ap-background-heading">
   <div className="ap-home-heading"><h2 id="ap-background-heading"><span className="ap-heading-icon"><Trophy size={21}/></span> Experience &amp; achievements</h2><Link className="ap-text-link" href="/portfolio/experience">Full experience <ArrowRight size={16}/></Link></div>
   <div className="ap-home-background">
    <article className="ap-home-summary"><h3>Open-source contributions</h3>{contributions.map(e=><div key={e.id}><p className="ap-accent">{e.company}</p><p>{e.description}</p></div>)}</article>
    <article className="ap-home-summary"><h3>Academic &amp; technical credentials</h3><ul>{profile.highlights.filter(h=>h.startsWith("Runner-up")).map(h=><li key={h}>{h}</li>)}</ul><Link className="ap-text-link" href="/portfolio/certifications">View certificates &amp; achievements <ArrowRight size={16}/></Link></article>
   </div>
  </section>
  <section className="ap-home-section ap-home-last" aria-labelledby="ap-skills-heading">
   <div className="ap-home-heading"><h2 id="ap-skills-heading"><span className="ap-heading-icon"><Goal size={21}/></span> Technical skills</h2><Link className="ap-text-link" href="/portfolio/skills">Full toolkit <ArrowRight size={16}/></Link></div>
   <div className="ap-home-skills">{skillGroups.map(g=><div key={g.title}><g.icon className="ap-formation-icon" size={20} aria-hidden="true"/><h3>{g.title}</h3><p>{g.names.filter(n=>skillNames.includes(n)).slice(0,4).join(" · ")}</p></div>)}</div>
  </section>
  <div className="ap-home-contact"><PitchLines/><div><h2>Let’s connect</h2><p>Open to internship opportunities in software engineering and cloud infrastructure.</p></div><Link className="ap-primary" href="/portfolio/contact">Contact me <ArrowRight size={16}/></Link></div>
 </>;
}

function ProjectsPage(){
 const projectIcons=[Braces,Database,ShieldCheck,GitPullRequest];
 return (
 <section className="ap-section" id="projects"><div className="ap-section-heading" data-reveal><div><p className="ap-section-kicker">The lineup</p><h1>Engineering projects</h1></div><p>Explore the systems, implementation and contributions behind each project.</p></div>
 <div className="ap-project-grid">{lockers.map((p,i)=>{const Icon=projectIcons[i%projectIcons.length];return <article className="ap-project ap-card" id={p.id} key={p.id} data-reveal>
 {p.image?<a className="ap-project-image ap-project-screenshot" href={p.image} target="_blank" rel="noreferrer" aria-label={`View full screenshot of ${p.title}`}><Image src={p.image} alt={p.imageCaption??p.title+" application screenshot"} fill sizes="(max-width: 700px) 92vw, (max-width: 1250px) 46vw, 560px" style={{objectFit:"contain"}} unoptimized/><span className="ap-screenshot-open"><ArrowUpRight size={16}/> Full screenshot</span></a>:<div className="ap-project-image ap-project-technical"><div className="ap-tech-pattern"/><div className="ap-project-emblem"><Icon size={43} strokeWidth={1.45}/></div><span>{p.status??"Engineering project"}</span><div className="ap-tech-line">{p.tech.slice(0,3).map(t=><b key={t}>{t}</b>)}</div></div>}
 <div className="ap-project-body">{p.imageCaption&&<p className="ap-screenshot-caption">{p.imageCaption}</p>}<h2>{p.title}</h2>{p.status&&<p className="ap-small ap-accent">{p.status}</p>}<p>{p.description}</p><div className="ap-tags">{p.tech.map(t=><span key={t}>{t}</span>)}</div><details className="ap-project-details"><summary>Implementation & architecture <span aria-hidden>+</span></summary><p>{p.contribution}</p><div className="ap-architecture"><Terminal size={15}/><span>{p.architecture}</span></div></details><div className="ap-project-actions">{p.repo&&<a className="ap-outline" href={p.repo} target="_blank" rel="noreferrer">{p.repoLabel??"View repository"} <ArrowUpRight size={16}/></a>}{p.demo&&<a className="ap-primary" href={p.demo} target="_blank" rel="noreferrer">{p.demoLabel??"Open live project"} <ArrowUpRight size={16}/></a>}</div></div>
 </article>;})}</div></section>
 );
}

function SkillsPage(){
 return (
 <section className="ap-section" id="skills"><div className="ap-section-heading" data-reveal><div><p className="ap-section-kicker">The tactics board</p><h1>Skills &amp; foundations</h1></div><p>Tools and technologies I work with and actively learn.</p></div><div className="ap-skill-grid"><PitchLines/>{skillGroups.map(g=><article className="ap-card ap-skill" data-reveal key={g.title}><g.icon className="ap-card-icon" size={27}/><h2>{g.title}</h2><div className="ap-tags">{g.names.filter(n=>skillNames.includes(n)).map(n=><span key={n}>{n}</span>)}</div></article>)}</div></section>
 );
}

function ExperiencePage(){
 return (
 <section className="ap-section" id="experience"><div className="ap-section-heading" data-reveal><div><p className="ap-section-kicker">Career progression</p><h1>Experience &amp; education</h1></div></div><div className="ap-experience-grid">{contributions.map(e=><article className="ap-card ap-experience" key={e.id} data-reveal><div className="ap-card-icon"><GitPullRequest size={25}/></div><span className="ap-small">{e.period}</span><h2>{e.role}</h2><p className="ap-accent">{e.company}</p><p>{e.description}</p><ul>{e.highlights.map(t=><li key={t}>{t}</li>)}</ul><a className="ap-text-link" href={prRecord} target="_blank" rel="noreferrer">Full pull request record <ArrowUpRight size={15}/></a></article>)}<article className="ap-card ap-experience" data-reveal><div className="ap-card-icon"><GraduationCap size={27}/></div><span className="ap-small">Expected graduation {profile.graduation}</span><h2>{profile.degree}</h2><p className="ap-accent">Pimpri Chinchwad University</p><p>{profile.location} · CGPA {profile.cgpa}/10</p><div className="ap-tags"><span>Computer science</span><span>Engineering fundamentals</span><span>Cloud infrastructure</span></div><a className="ap-text-link" href={profile.resume} download>View full academic details in resume <ArrowRight size={16}/></a></article></div></section>
 );
}

function CertificationsPage(){
 return (
 <section className="ap-section" id="certifications"><div className="ap-section-heading" data-reveal><div className="ap-award-heading"><Trophy size={30} strokeWidth={1.5} aria-hidden="true"/><div><p className="ap-section-kicker">Trophy cabinet</p><h1>Certificates &amp; achievements</h1></div></div><p>Explore the original documents, technical learning and recognition.</p></div><a className="ap-outline" href={certificateArchive} target="_blank" rel="noreferrer">View complete certificate archive <ArrowUpRight size={16}/></a><CertificateGallery entries={trophies}/></section>
 );
}

function ContactPage(){
 return <section className="ap-section" id="contact">
  <div className="ap-section-heading"><div><p className="ap-section-kicker">Beyond the pitch</p><h1>Contact</h1></div><p>Open to software engineering, cloud infrastructure and internship opportunities.</p></div>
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
   <Link className="ap-brand" href="/portfolio"><span className="ap-monogram">AK</span><span className="ap-brand-name">Atharva Kathe<small>THE FINAL XI</small></span></Link>
   <nav aria-label="Portfolio navigation" className="ap-nav">{nav.map(item=><Link key={item.id} href={portfolioHref(item.id)} aria-current={page===item.id?"page":undefined}>{item.label}</Link>)}</nav>
   <div className="ap-header-actions"><a className="ap-outline ap-header-resume" href={profile.resume} download><Download size={15}/> Resume</a><PortfolioTheme key={page}/></div>
  </div></header>
  <div className="ap-container ap-page-container">
   <div className="ap-page-main" id="main-content" tabIndex={-1}><Page/></div>
   <div id="photography-credit" className="ap-photo-credit">Stadium photograph: <a href="https://commons.wikimedia.org/wiki/File:West_Ham_United_FC_stadium_Inside.jpg" target="_blank" rel="noreferrer">Sustain Health Magazine / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> · Cropped and shaded for display; no affiliation implied.</div><footer className="ap-footer"><span>© {profile.name}</span><Link href="/journey" className="ap-stadium-link"><Goal size={17}/> Enter the Stadium <ArrowUpRight size={14}/></Link><a href="#top">Back to top ↑</a></footer>
  </div>
 </div>;
}
