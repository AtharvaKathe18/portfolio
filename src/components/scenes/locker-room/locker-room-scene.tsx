"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, FolderGit2, Github } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SceneContainer } from "@/components/layout/scene-container";
import { staggerContainer, staggerItem } from "@/lib/motion";
import projects from "@/data/projects.json";
import type { Project } from "@/types";

interface LockerRoomSceneProps {
  onContinue: () => void;
}

/**
 * LockerRoomScene — scene 5 "Locker Room" (docs/06_SCENES.md).
 * Football lockers where each locker represents a project.
 * Clicking a locker opens a modal with project details.
 */
export function LockerRoomScene({ onContinue }: LockerRoomSceneProps) {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <SceneContainer sectionId="locker-room" label="Locker room scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
        {/* Ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/5 blur-3xl"
        />

        <div className="relative z-10 w-full max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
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

          {/* Locker grid */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
          >
            {projects.map((project) => (
              <motion.button
                key={project.id}
                variants={staggerItem}
                type="button"
                onClick={() => setSelected(project)}
                className="card-glass group flex flex-col gap-4 rounded-2xl p-6 text-left transition-all duration-300 hover:border-gold/40 hover:bg-gold/5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10 transition-colors duration-300 group-hover:bg-gold/20">
                    <FolderGit2 className="h-6 w-6 text-gold" aria-hidden />
                  </div>
                  {project.featured && <Badge variant="gold">Featured</Badge>}
                </div>
                <div>
                  <h2 className="font-heading text-base font-semibold text-foreground">
                    {project.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/60">
                    {project.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.tech.slice(0, 3).map((tech) => (
                    <Badge key={tech}>{tech}</Badge>
                  ))}
                  {project.tech.length > 3 && (
                    <Badge>+{project.tech.length - 3}</Badge>
                  )}
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Continue */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-12 text-center"
          >
            <Button onClick={onContinue} size="lg">
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Project modal */}
      <Modal
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
      >
        {selected && (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-foreground/70">
              {selected.longDescription}
            </p>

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
          </div>
        )}
      </Modal>
    </SceneContainer>
  );
}