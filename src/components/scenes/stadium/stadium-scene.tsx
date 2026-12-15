"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Briefcase, Code, FolderGit2, Award, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";
import { StadiumEnvironment } from "@/components/three/StadiumEnvironment";
import {
  floodlightReveal,
  pitchReveal,
  standsReveal,
} from "@/lib/motion";
import { AboutSection } from "@/components/scenes/stadium/sections/about-section";
import { SkillsSection } from "@/components/scenes/stadium/sections/skills-section";
import { ExperienceSection } from "@/components/scenes/stadium/sections/experience-section";
import { TimelineSection } from "@/components/scenes/stadium/sections/timeline-section";
import { ProjectsSection } from "@/components/scenes/stadium/sections/projects-section";
import { AchievementsSection } from "@/components/scenes/stadium/sections/achievements-section";
import { ContactSection } from "@/components/scenes/stadium/sections/contact-section";
import about from "@/data/about.json";
import projects from "@/data/projects.json";
import achievements from "@/data/achievements.json";

type SectionId = "about" | "skills" | "projects" | "experience" | "achievements" | "contact" | null;

/**
 * StadiumScene — scene 7 "Main Stadium" (docs/06_SCENES.md).
 * Cinematic portfolio command center with stadium environment.
 */
export function StadiumScene() {
  const [activeSection, setActiveSection] = useState<SectionId>(null);
  const [showRecruiterMode, setShowRecruiterMode] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [uiVisible, setUiVisible] = useState(false);

  // Check WebGL support and reduced motion
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) {
        setWebglAvailable(false);
      }
    } catch {
      setWebglAvailable(false);
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWebglAvailable(false);
    }
  }, []);

  const sections = [
    { id: "about" as SectionId, label: "About", icon: User },
    { id: "skills" as SectionId, label: "Skills", icon: Code },
    { id: "projects" as SectionId, label: "Projects", icon: FolderGit2 },
    { id: "experience" as SectionId, label: "Experience", icon: Briefcase },
    { id: "achievements" as SectionId, label: "Credentials", icon: Award },
    { id: "contact" as SectionId, label: "Contact", icon: Mail },
  ];

  const scrollToSection = (sectionId: SectionId) => {
    if (!sectionId) return;
    setActiveSection(sectionId);
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const contentOpacity = uiVisible || !webglAvailable ? 1 : 0;
  const contentY = uiVisible || !webglAvailable ? 0 : 20;

  return (
    <SceneContainer sectionId="stadium" label="Research portfolio scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* ========== 3D STADIUM ENVIRONMENT ========== */}
        {webglAvailable && (
          <div className="absolute inset-0 z-0">
            <StadiumEnvironment onInteractive={() => setUiVisible(true)} />
          </div>
        )}

        {/* ========== FALLBACK CSS ENVIRONMENT (V1) ========== */}
        {!webglAvailable && (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {/* Night sky */}
            <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-transparent" />

            {/* Distant stadium silhouette */}
            <motion.div
              variants={standsReveal}
              initial="hidden"
              animate="visible"
              className="absolute left-0 right-0 top-0 h-1/3"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-gold/[0.03] to-transparent blur-3xl" />
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
            </motion.div>

            {/* Floodlights */}
            <motion.div
              variants={floodlightReveal}
              initial="hidden"
              animate="visible"
              className="absolute left-[10%] top-0 h-64 w-64"
            >
              <div className="h-full w-full rounded-full bg-gold/10 blur-3xl" />
            </motion.div>
            <motion.div
              variants={floodlightReveal}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
              className="absolute right-[10%] top-0 h-64 w-64"
            >
              <div className="h-full w-full rounded-full bg-gold/10 blur-3xl" />
            </motion.div>

            {/* Pitch */}
            <motion.div
              variants={pitchReveal}
              initial="hidden"
              animate="visible"
              className="absolute bottom-0 left-0 right-0 h-1/4"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-gold/[0.02] via-transparent to-transparent" />
              <div className="absolute bottom-8 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full border border-gold/10" />
            </motion.div>
          </div>
        )}

        {/* ========== HUD ========== */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: contentOpacity }}
          transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.3 : 0 }}
          className="relative z-20 flex items-center justify-between border-b border-white/5 bg-background/80 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8"
        >
          {/* Left: Name/Role */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/10">
              <User className="h-5 w-5 text-gold" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{about.name}</p>
              <p className="text-xs text-foreground/60">{about.role}</p>
            </div>
          </div>

          {/* Right: Navigation */}
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Stadium navigation">
            {sections.map((section) => (
              <Button
                key={section.id}
                variant={activeSection === section.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                className="gap-2"
              >
                <section.icon className="h-4 w-4" aria-hidden />
                {section.label}
              </Button>
            ))}
          </nav>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="sm:hidden"
            onClick={() => setShowRecruiterMode(!showRecruiterMode)}
          >
            Menu
          </Button>
        </motion.div>

        {/* ========== MOBILE NAVIGATION ========== */}
        {showRecruiterMode && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-20 border-b border-white/5 bg-background/95 px-4 py-3 sm:hidden"
          >
            <div className="flex flex-wrap gap-2">
              {sections.map((section) => (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setActiveSection(activeSection === section.id ? null : section.id);
                    setShowRecruiterMode(false);
                  }}
                >
                  <section.icon className="h-4 w-4" aria-hidden />
                  {section.label}
                </Button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ========== MAIN CONTENT ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: contentOpacity, y: contentY }}
          transition={{ duration: 0.6, delay: uiVisible || !webglAvailable ? 0.2 : 0 }}
          className="relative z-10 flex-1 overflow-y-auto"
        >
          {/* Scoreboard */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: contentOpacity }}
            transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.3 : 0 }}
            className="border-b border-white/5 bg-background/50 py-12"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                  {about.name.toUpperCase()}
                </h1>
                <p className="mt-2 text-lg text-foreground/60 sm:text-xl">
                  {about.role}
                </p>
              </div>

              {/* Stats */}
              <div className="mt-8 grid grid-cols-3 gap-4 sm:gap-8">
                <div className="text-center">
                  <p className="font-heading text-2xl font-bold text-gold sm:text-3xl">
                    {String(projects.length).padStart(2, "0")}
                  </p>
                  <p className="text-xs text-foreground/60 sm:text-sm">Research Projects</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-2xl font-bold text-gold sm:text-3xl">
                    02
                  </p>
                  <p className="text-xs text-foreground/60 sm:text-sm">Research Placements</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-2xl font-bold text-gold sm:text-3xl">
                    {String(achievements.length).padStart(2, "0")}
                  </p>
                  <p className="text-xs text-foreground/60 sm:text-sm">Academic Highlights</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <a href="/resume/Atharva_RESUME.pdf" target="_blank" rel="noopener noreferrer">
                    <FileText className="h-4 w-4" aria-hidden />
                    Download Resume
                  </a>
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => scrollToSection("achievements")}>
                  <Award className="h-4 w-4" aria-hidden />
                  View Achievements
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Active sections */}
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            {/* About Section - Always visible */}
            {(!activeSection || activeSection === "about") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.5 : 0 }}
                className="mb-12"
              >
                <AboutSection />
              </motion.div>
            )}

            {/* Skills Section */}
            {(!activeSection || activeSection === "skills") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.6 : 0 }}
                className="mb-12"
              >
                <SkillsSection />
              </motion.div>
            )}

            {/* Experience Section */}
            {(!activeSection || activeSection === "experience") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.7 : 0 }}
                className="mb-12"
              >
                <ExperienceSection />
              </motion.div>
            )}

            {/* Timeline Section */}
            {(!activeSection || activeSection === "experience") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.8 : 0 }}
                className="mb-12"
              >
                <TimelineSection />
              </motion.div>
            )}

            {/* Projects Section */}
            {(!activeSection || activeSection === "projects") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 0.9 : 0 }}
                className="mb-12"
              >
                <ProjectsSection />
              </motion.div>
            )}

            {/* Achievements Section */}
            {(!activeSection || activeSection === "achievements") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 1.0 : 0 }}
                className="mb-12"
              >
                <AchievementsSection />
              </motion.div>
            )}

            {/* Contact Section */}
            {(!activeSection || activeSection === "contact") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: contentOpacity }}
                transition={{ duration: 0.5, delay: uiVisible || !webglAvailable ? 1.1 : 0 }}
                className="mb-12"
              >
                <ContactSection />
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </SceneContainer>
  );
}
