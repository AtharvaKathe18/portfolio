"use client";

import Link from "next/link";
import { ArrowRight, Download, Github, Linkedin, Trophy } from "lucide-react";
import about from "@/data/about.json";

export function LandingHero() {
  return (
    <div className="relative flex min-h-[calc(100dvh-64px)] w-full flex-col overflow-hidden bg-[#0c1425] text-[#f7f4ec]">
      <div className="absolute inset-0 bg-[url('/matchday/dressing-room.webp')] bg-cover bg-[position:65%_center]" aria-hidden/>
      <div className="absolute inset-0 bg-gradient-to-r from-[#070e20] via-[#080f20]/80 to-[#0b1224]/20" aria-hidden/>
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 py-20 sm:px-12">
        <p className="text-[11px] font-bold tracking-[.26em] text-[#ebc987] uppercase">Software engineering portfolio</p>
        <h1 id="landing-heading" className="mt-6 font-heading text-[clamp(3.5rem,10vw,8.5rem)] leading-[.84] font-black tracking-[-.075em] uppercase">Atharva<br/><span className="text-[#eacc8e]">Kathe.</span></h1>
        <p className="mt-7 max-w-lg text-base leading-relaxed text-[#e0e4ed] sm:text-lg">{about.role}</p>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#c3cbd9]">Explore my projects, open-source contributions, technical skills and achievements — or step onto the pitch and play your way through my career.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/journey?view=portfolio" className="inline-flex items-center gap-3 border border-[#f7e3bc] bg-[#e1bd78] px-6 py-4 text-sm font-bold text-[#152139] hover:bg-[#f5d99f]">Explore portfolio <ArrowRight size={18}/></Link>
          <Link href="/journey" className="inline-flex items-center gap-3 border border-[#e7c487]/60 bg-[#122039]/80 px-6 py-4 text-sm font-bold hover:bg-[#253650]"><Trophy size={18}/> Play penalty challenge <ArrowRight size={17}/></Link>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-7 text-xs font-semibold text-[#e5dfd2]">
          <a href="/resume/Atharva_RESUME.pdf" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-[#ebc987]"><Download size={16}/> Resume</a>
          <a href="https://github.com/AtharvaKathe18" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-[#ebc987]"><Github size={16}/> GitHub</a>
          <a href="https://linkedin.com/in/atharva-kathe-84a178325/" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-[#ebc987]"><Linkedin size={16}/> LinkedIn</a>
        </div>
      </div>
      <div className="relative z-10 flex flex-wrap gap-6 border-t border-white/20 bg-[#0b1425]/90 px-6 py-5 pl-6 text-xs text-[#d4dbe7] sm:pl-14">
        <span><b className="text-[#efce8d]">8.51 / 10</b> · CGPA</span><span><b className="text-[#efce8d]">2028</b> · B.Tech CSE</span><span>Pimpri Chinchwad University · Pune</span>
      </div>
    </div>
  );
}
