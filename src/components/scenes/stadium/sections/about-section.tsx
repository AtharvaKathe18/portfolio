"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import about from "@/data/about.json";

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-24 py-20">
      <SectionHeading eyebrow="The Engineer" title="About Atharva" description="Building useful software, reliable services and open-source tools." />
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} className="grid gap-8 lg:grid-cols-2">
        <motion.div variants={staggerItem} className="card-glass rounded-2xl p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Computer Science student</p>
          <h3 className="mt-3 font-heading text-2xl font-semibold text-foreground">{about.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-gold">{about.role}</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm text-foreground/60"><MapPin className="h-4 w-4 text-gold" aria-hidden />{about.location}</span>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-2xl font-semibold text-gold">9.29</p><p className="mt-1 text-xs text-foreground/55">MSc CGPA / 10</p></div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-2xl font-semibold text-gold">8.88</p><p className="mt-1 text-xs text-foreground/55">BSc CGPA / 10</p></div>
          </div>
        </motion.div>
        <motion.div variants={staggerItem} className="card-glass rounded-2xl p-8">
          <p className="text-sm leading-relaxed text-foreground/70">{about.bio}</p>
          <ul className="mt-6 space-y-3">{about.highlights.map((item) => <li key={item} className="flex items-start gap-3 text-sm text-foreground/70"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{item}</li>)}</ul>
        </motion.div>
      </motion.div>
    </section>
  );
}