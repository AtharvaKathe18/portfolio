"use client";

import { useState } from "react";
import { motion, useTransform } from "framer-motion";
import { ArrowRight, ExternalLink, Github, Lock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SceneContainer } from "@/components/layout/scene-container";
import {
  lockerBase,
  lockerCtaReveal,
  lockerHover,
  lockerModalEnter,
  lockerReveal,
  lockerRoomEnter,
  lockerTextReveal,
  staggerContainer,
} from "@/lib/motion";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";
import projects from "@/data/projects.json";
import type { Project } from "@/types";

interface LockerRoomSceneProps {
  onContinue: () => void;
}

/**
 * LockerRoomScene — scene 5 "Locker Room" (docs/06_SCENES.md).
 * Interactive football lockers where each locker represents a project.
 * Clicking opens the locker to reveal project details.
 */
export function LockerRoomScene({ onContinue }: LockerRoomSceneProps) {
  const [selected, setSelected] = useState<Project | null>(null);

  // Mouse parallax for depth
  const mouse = useMouseParallax(0.01);
  const bgX = useTransform(mouse.x, (val) => val * 0.3);
  const bgY = useTransform(mouse.y, (val) => val * 0.3);

  return (
    <SceneContainer sectionId="locker-room" label="Locker room scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
        {/* ========== BACKGROUND — locker room atmosphere ========== */}
        <motion.div
          aria-hidden
          style={{ x: bgX, y: bgY }}
          className="pointer-events-none absolute inset-0"
        >
          {/* Room ambient glow */}
          <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.04] blur-3xl sm:h-[40rem] sm:w-[40rem]" />
          {/* Wall texture */}
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
        </motion.div>

        {/* ========== SPOTLIGHT BEAMS ========== */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          {/* Left spotlight */}
          <div className="absolute left-[15%] top-0 h-full w-40 bg-gradient-to-b from-gold/[0.03] to-transparent blur-2xl" />
          {/* Right spotlight */}
          <div className="absolute right-[15%] top-0 h-full w-40 bg-gradient-to-b from-gold/[0.03] to-transparent blur-2xl" />
          {/* Center spotlight */}
          <div className="absolute left-1/2 top-0 h-2/3 w-32 -translate-x-1/2 bg-gradient-to-b from-gold/[0.02] to-transparent blur-2xl" />
        </motion.div>

        {/* ========== CONTENT ========== */}
        <motion.div
          variants={lockerRoomEnter}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-5xl"
        >
          {/* Header */}
          <motion.div
            variants={lockerTextReveal}
            initial="hidden"
            animate="visible"
            className="text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Scene 04
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Locker Room
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
              Every project has its own locker. Open one to see what is inside.
            </p>
          </motion.div>

          {/* Locker grid — staggered reveal */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4"
          >
            {projects.map((project, index) => (
              <motion.button
                key={project.id}
                variants={lockerReveal}
                whileHover={lockerHover}
                whileTap={lockerBase}
                type="button"
                onClick={() => setSelected(project)}
                className="group relative flex flex-col items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-6 text-center backdrop-blur-sm transition-all duration-300 hover:border-gold/40 hover:bg-gold/[0.03] sm:p-8"
                style={{
                  transformStyle: "preserve-3d",
                  perspective: "1000px",
                }}
              >
                {/* Locker number */}
                <div className="font-heading text-3xl font-bold text-gold/30 transition-all duration-300 group-hover:text-gold/60 sm:text-4xl">
                  {String(index + 1).padStart(2, "0")}
                </div>

                {/* Locker icon */}
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold/10 transition-all duration-300 group-hover:bg-gold/20 group-hover:shadow-lg group-hover:shadow-gold/20 sm:h-16 sm:w-16">
                    <Lock className="h-6 w-6 text-gold sm:h-7 sm:w-7" aria-hidden />
                  </div>
                  {/* Hover glow */}
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-xl bg-gold/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{ filter: "blur(15px)" }}
                  />
                </div>

                {/* Project title */}
                <div>
                  <h2 className="font-heading text-sm font-semibold text-foreground transition-all duration-300 group-hover:text-gold sm:text-base">
                    {project.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs text-foreground/50 sm:text-sm">
                    {project.description}
                  </p>
                </div>

                {/* Tech stack preview */}
                <div className="flex flex-wrap justify-center gap-1">
                  {project.tech.slice(0, 2).map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                  {project.tech.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{project.tech.length - 2}
                    </Badge>
                  )}
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Continue CTA */}
          <motion.div
            variants={lockerCtaReveal}
            initial="hidden"
            animate="visible"
            className="mt-12 text-center"
          >
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative inline-block"
            >
              {/* Light sweep */}
              <motion.div
                aria-hidden
                className="absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-gold/20 to-transparent"
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{
                  duration: 1.2,
                  ease: "easeInOut",
                  delay: 0.3,
                }}
              />
              <Button
                onClick={onContinue}
                size="lg"
                className="relative overflow-hidden shadow-lg shadow-gold/10"
              >
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Project detail modal */}
      <Modal
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
        className="max-w-2xl"
      >
        {selected && (
          <motion.div
            variants={lockerModalEnter}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Locker number */}
            <div className="font-heading text-5xl font-bold text-gold/30">
              {String(projects.findIndex((p) => p.id === selected.id) + 1).padStart(2, "0")}
            </div>

            {/* Screenshots */}
            {selected.screenshots && selected.screenshots.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  Screenshots
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {selected.screenshots.slice(0, 4).map((src) => (
                    <div
                      key={src}
                      className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`${selected.title} screenshot`}
                        className="h-auto w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <p className="text-sm leading-relaxed text-foreground/70">
              {selected.longDescription || selected.description}
            </p>

            {/* Tech stack */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                Tech Stack
              </p>
              <div className="flex flex-wrap gap-2">
                {selected.tech.map((tech) => (
                  <Badge key={tech}>{tech}</Badge>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              {selected.github && (
                <Button asChild variant="outline" size="sm">
                  <a
                    href={selected.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="h-4 w-4" aria-hidden />
                    GitHub
                  </a>
                </Button>
              )}
              {selected.demo && (
                <Button asChild size="sm">
                  <a href={selected.demo} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    Live Demo
                  </a>
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </Modal>
    </SceneContainer>
  );
}