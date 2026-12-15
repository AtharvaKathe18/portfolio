"use client";

import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import type { Hackathon } from "@/types";
import hackathons from "@/data/hackathons.json";

export function HackathonsSection() {
  const entries = hackathons as Hackathon[];
  if (entries.length === 0) return null;
  return (
    <section id="hackathons" aria-labelledby="hackathons-heading" className="scroll-mt-24 py-20">
      <SectionHeading eyebrow="Events" title="Research Events" description="Selected scientific events and presentations." />
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} className="grid gap-6 md:grid-cols-3">
        {entries.map((item) => <motion.article key={item.id} variants={staggerItem} className="card-glass flex flex-col gap-4 rounded-2xl p-6">
          <div className="flex items-center justify-between"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10"><Trophy className="h-6 w-6 text-gold" aria-hidden /></div><Badge variant="gold">{item.position}</Badge></div>
          <div><h3 className="font-heading text-base font-semibold text-foreground">{item.name}</h3><p className="mt-1 text-xs text-foreground/50">{item.year}</p></div><p className="text-sm leading-relaxed text-foreground/60">{item.description}</p><div className="mt-auto flex flex-wrap gap-2">{item.tech.map((tech) => <Badge key={tech}>{tech}</Badge>)}</div>
        </motion.article>)}
      </motion.div>
    </section>
  );
}