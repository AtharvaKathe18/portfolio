"use client";

import { motion } from "framer-motion";
import { Briefcase } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import experience from "@/data/experience.json";

/**
 * ExperienceSection — "Experience" dashboard section.
 */
export function ExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="scroll-mt-24 py-20">
      <SectionHeading
        eyebrow="Match History"
        title="Experience"
        description="The clubs and roles that shaped my career."
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-6"
      >
        {experience.map((entry) => (
          <motion.article
            key={entry.id}
            variants={staggerItem}
            className="card-glass rounded-2xl p-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/10">
                  <Briefcase className="h-6 w-6 text-gold" aria-hidden />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground">
                    {entry.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-gold">{entry.company}</p>
                </div>
              </div>
              <span className="shrink-0 text-sm text-foreground/50">{entry.period}</span>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-foreground/70">
              {entry.description}
            </p>

            <ul className="mt-4 space-y-2">
              {entry.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-3 text-sm text-foreground/60"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  {highlight}
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}