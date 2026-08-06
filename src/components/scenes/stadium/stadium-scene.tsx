"use client";

import { motion } from "framer-motion";

import { AboutSection } from "@/components/scenes/stadium/sections/about-section";
import { SkillsSection } from "@/components/scenes/stadium/sections/skills-section";
import { ExperienceSection } from "@/components/scenes/stadium/sections/experience-section";
import { TimelineSection } from "@/components/scenes/stadium/sections/timeline-section";
import { ProjectsSection } from "@/components/scenes/stadium/sections/projects-section";
import { HackathonsSection } from "@/components/scenes/stadium/sections/hackathons-section";
import { AchievementsSection } from "@/components/scenes/stadium/sections/achievements-section";
import { ContactSection } from "@/components/scenes/stadium/sections/contact-section";

/**
 * StadiumScene — scene 7 "Main Stadium" (docs/06_SCENES.md).
 * The portfolio dashboard with all sections visible.
 */
export function StadiumScene() {
  return (
    <div className="relative">
      {/* Stadium header */}
      <div className="relative overflow-hidden border-b border-white/5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-transparent"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Scene 06
            </p>
            <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              The Main Stadium
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-foreground/60 sm:text-base">
              Welcome to the full portfolio. Every section is a part of the game plan.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Dashboard sections */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AboutSection />
        <SkillsSection />
        <ExperienceSection />
        <TimelineSection />
        <ProjectsSection />
        <HackathonsSection />
        <AchievementsSection />
        <ContactSection />
      </div>
    </div>
  );
}