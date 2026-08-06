"use client";

import { motion } from "framer-motion";

import { SectionHeading } from "@/components/ui/section-heading";
import { getIcon } from "@/lib/icons";
import { staggerContainer, staggerItem } from "@/lib/motion";
import timeline from "@/data/timeline.json";

/**
 * TimelineSection — "Timeline" dashboard section with vertical journey line.
 */
export function TimelineSection() {
  return (
    <section id="timeline" aria-labelledby="timeline-heading" className="scroll-mt-24 py-20">
      <SectionHeading
        eyebrow="Career Path"
        title="Timeline"
        description="The journey from first kickoff to the main stadium."
      />

      <motion.ol
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="relative space-y-8 border-l border-gold/20 pl-8"
      >
        {timeline.map((entry) => {
          const Icon = getIcon(entry.icon);
          return (
            <motion.li key={entry.id} variants={staggerItem} className="relative">
              <span className="absolute -left-[2.6rem] flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 bg-background">
                <Icon className="h-4 w-4 text-gold" aria-hidden />
              </span>
              <div className="card-glass rounded-2xl p-6">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  {entry.year}
                </span>
                <h3 className="mt-2 font-heading text-lg font-semibold text-foreground">
                  {entry.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                  {entry.description}
                </p>
              </div>
            </motion.li>
          );
        })}
      </motion.ol>
    </section>
  );
}