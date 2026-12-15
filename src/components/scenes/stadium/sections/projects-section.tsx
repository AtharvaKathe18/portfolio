"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, FolderGit2, Github } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import projects from "@/data/projects.json";
import type { Project } from "@/types";

/**
 * ProjectsSection — "Projects" dashboard section with modal details.
 */
export function ProjectsSection() {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-24 py-20">
      <SectionHeading
        eyebrow="The Portfolio"
        title="Research Projects"
        description="Research projects spanning nanotechnology, molecular biology and environmental biotechnology."
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {projects.map((project) => (
          <motion.button
            key={project.id}
            variants={staggerItem}
            type="button"
            onClick={() => setSelected(project)}
            className="card-glass group flex flex-col gap-4 rounded-2xl p-6 text-left transition-all duration-300 hover:border-gold/40 hover:bg-gold/5"
          >
            <div className="relative -mx-6 -mt-6 mb-1 h-40 overflow-hidden rounded-t-2xl bg-white/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.image} alt="" className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
              {project.featured && <div className="absolute right-4 top-4"><Badge variant="gold">Featured</Badge></div>}
            </div>
            <div>
              <h3 className="font-heading text-base font-semibold text-foreground">
                {project.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/60">
                {project.description}
              </p>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              {project.tech.slice(0, 3).map((tech) => (
                <Badge key={tech}>{tech}</Badge>
              ))}
              {project.tech.length > 3 && <Badge>+{project.tech.length - 3}</Badge>}
            </div>
          </motion.button>
        ))}
      </motion.div>

      {/* Project modal */}
      <Modal
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
      >
        {selected && (
          <div className="space-y-6">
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
                  <a href={selected.github} target="_blank" rel="noopener noreferrer">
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
    </section>
  );
}