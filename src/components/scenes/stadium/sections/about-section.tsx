"use client";

import { motion } from "framer-motion";
import { MapPin, Mail } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import about from "@/data/about.json";

/**
 * AboutSection — "About Me" dashboard section.
 */
export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-24 py-20">
      <SectionHeading
        eyebrow="The Player"
        title="About Me"
        description="Who I am and what drives me."
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="grid gap-8 lg:grid-cols-2"
      >
        <motion.div variants={staggerItem} className="card-glass rounded-2xl p-8">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            {about.name}
          </h3>
          <p className="mt-1 text-sm font-medium text-gold">{about.role}</p>

          <div className="mt-4 flex flex-col gap-2 text-sm text-foreground/60">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gold" aria-hidden />
              {about.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4 text-gold" aria-hidden />
              {about.email}
            </span>
          </div>
        </motion.div>

        <motion.div variants={staggerItem} className="card-glass rounded-2xl p-8">
          <p className="text-sm leading-relaxed text-foreground/70">{about.bio}</p>

          <ul className="mt-6 space-y-3">
            {about.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-3 text-sm text-foreground/70"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                {highlight}
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </section>
  );
}