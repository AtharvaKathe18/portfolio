"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIcon } from "@/lib/icons";
import { staggerContainer, staggerItem } from "@/lib/motion";
import achievements from "@/data/achievements.json";\nimport certificates from "@/data/certificates.json";

export function AchievementsSection() {
  return (
    <section id="achievements" aria-labelledby="achievements-heading" className="scroll-mt-24 py-20">
      <SectionHeading eyebrow="Credentials" title="Certifications & Highlights" description="Hackathon results, open-source work and selected verified course completions." />
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} className="grid gap-6 sm:grid-cols-2">
        {[...achievements, ...certificates.map((item) => ({ ...item, description: `${item.issuer} · ${item.date}. ${item.description}` }))].map((item) => { const Icon = getIcon(item.icon); return <motion.article key={item.id} variants={staggerItem} className="card-glass flex items-start gap-4 rounded-2xl p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/10"><Icon className="h-6 w-6 text-gold" aria-hidden /></div>
          <div><h3 className="font-heading text-base font-semibold text-foreground">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-foreground/60">{item.description}</p></div>
        </motion.article>; })}
      </motion.div>
    </section>
  );
}