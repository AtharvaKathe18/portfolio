"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Briefcase, Code, FolderGit2, Award, Mail, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";
import { StadiumEnvironment } from "@/components/three/StadiumEnvironment";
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
 * Cinematic software portfolio command center with a 3D infrastructure environment.
 */
export function StadiumScene() {
  const [activeSection, setActiveSection] = useState<SectionId>(null);
  const [showRecruiterMode, setShowRecruiterMode] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [uiVisible, setUiVisible] = useState(false);
  const [journeyStage, setJourneyStage] = useState<"locker-room" | "trophy-room" | "stadium">("locker-room");

  // Check WebGL support and reduced motion
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) {
        setWebglAvailable(false);
        setJourneyStage("stadium");
      }
    } catch {
      setWebglAvailable(false);
      setJourneyStage("stadium");
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWebglAvailable(false);
    }
  }, []);

  const sections = [
    { id: "about" as SectionId, label: "Player", icon: User },
    { id: "skills" as SectionId, label: "Attributes", icon: Code },
    { id: "projects" as SectionId, label: "Projects", icon: FolderGit2 },
    { id: "experience" as SectionId, label: "Career", icon: Briefcase },
    { id: "achievements" as SectionId, label: "Trophies", icon: Award },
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
    <SceneContainer sectionId="stadium" label="Football game-inspired software engineering portfolio scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* ========== 3D STADIUM ENVIRONMENT ========== */}
        {webglAvailable && (
          <div className="absolute inset-0 z-0">
            <StadiumEnvironment onStageChange={setJourneyStage} onInteractive={() => setUiVisible(true)} />
          </div>
        )}

        {/* ========== STADIUM FALLBACK ENVIRONMENT ========== */}
        {!webglAvailable && (
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-[#07130f]">
            <div className="absolute inset-x-[5%] top-[18%] h-[62%] rounded-[48%] border border-white/10 bg-gradient-to-b from-emerald-900/50 to-emerald-950/70 shadow-[0_0_100px_rgba(34,197,94,0.12)]">
              <div className="absolute inset-[7%] border border-white/35" />
              <div className="absolute left-1/2 top-[7%] h-[86%] border-l border-white/30" />
              <div className="absolute left-1/2 top-1/2 aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30" />
              <div className="absolute left-[7%] top-[28%] h-[44%] w-[15%] border border-white/30" />
              <div className="absolute right-[7%] top-[28%] h-[44%] w-[15%] border border-white/30" />
            </div>
            <div className="absolute left-[12%] top-0 h-52 w-52 rounded-full bg-sky-200/15 blur-[90px]" />
            <div className="absolute right-[12%] top-0 h-52 w-52 rounded-full bg-sky-200/15 blur-[90px]" />
          </div>
        )}

        {/* ========== CINEMATIC JOURNEY CHAPTER ========== */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 w-[min(92%,620px)] -translate-x-1/2"
        >
          <div className="rounded-2xl border border-white/15 bg-[#07130f]/75 px-4 py-3 shadow-2xl backdrop-blur-xl sm:px-6">
            <div className="mb-2 flex items-center justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.24em] text-white/45">
              <span>THE JOURNEY</span><span>{String(["locker-room", "trophy-room", "stadium"].indexOf(journeyStage) + 1).padStart(2, "0")} / 03</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "locker-room", label: "The Locker Room" },
                { id: "trophy-room", label: "The Trophy Cabinet" },
                { id: "stadium", label: "The Stadium" },
              ].map((stage, index) => {
                const active = journeyStage === stage.id;
                const complete = ["locker-room", "trophy-room", "stadium"].indexOf(journeyStage) > index;
                return <div key={stage.id} className={`rounded-lg border px-2 py-2 text-center transition-colors ${active ? "border-emerald-300/60 bg-emerald-400/15 text-white" : complete ? "border-emerald-300/20 text-emerald-200/75" : "border-white/10 text-white/40"}`}>
                  <span className="block text-[9px] tracking-[0.18em]">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase leading-tight sm:text-[10px]">{stage.label}</span>
                </div>;
              })}
            </div>
          </div>
        </motion.div>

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
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-foreground">{about.name}</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-emerald-200/75">{about.role}</p>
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
            className="border-y border-white/10 bg-[#07130f]/75 py-12 shadow-[0_18px_60px_rgba(0,0,0,0.3)] backdrop-blur-md"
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
                  <p className="text-xs text-foreground/60 sm:text-sm">Projects</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-2xl font-bold text-gold sm:text-3xl">
                    02
                  </p>
                  <p className="text-xs text-foreground/60 sm:text-sm">Open-source projects</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-2xl font-bold text-gold sm:text-3xl">
                    {String(achievements.length).padStart(2, "0")}
                  </p>
                  <p className="text-xs text-foreground/60 sm:text-sm">Trophies & awards</p>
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
