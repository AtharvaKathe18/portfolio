"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SceneContainer } from "@/components/layout/scene-container";
import { getIcon } from "@/lib/icons";
import { staggerContainer, staggerItem } from "@/lib/motion";
import certificates from "@/data/certificates.json";
import type { Certificate } from "@/types";

interface TrophyRoomSceneProps {
  onContinue: () => void;
}

/**
 * TrophyRoomScene — scene 4 "Trophy Room" (docs/06_SCENES.md).
 * Elegant trophy cabinet where each trophy represents a certification.
 * Clicking a trophy opens a modal with details and verification link.
 */
export function TrophyRoomScene({ onContinue }: TrophyRoomSceneProps) {
  const [selected, setSelected] = useState<Certificate | null>(null);

  return (
    <SceneContainer sectionId="trophy-room" label="Trophy room scene" className="min-h-dvh">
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
              Scene 03
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Trophy Room
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
              Certifications earned along the way. Click a trophy to see the details.
            </p>
          </motion.div>

          {/* Trophy cabinet */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6"
          >
            {certificates.map((cert) => {
              const Icon = getIcon(cert.icon);
              return (
                <motion.button
                  key={cert.id}
                  variants={staggerItem}
                  type="button"
                  onClick={() => setSelected(cert)}
                  className="card-glass group flex flex-col items-center gap-3 rounded-2xl p-6 text-center transition-all duration-300 hover:border-gold/40 hover:bg-gold/5 sm:p-8"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/10 transition-colors duration-300 group-hover:bg-gold/20 sm:h-20 sm:w-20">
                    <Icon className="h-8 w-8 text-gold sm:h-10 sm:w-10" aria-hidden />
                  </div>
                  <div>
                    <h2 className="font-heading text-sm font-semibold text-foreground sm:text-base">
                      {cert.title}
                    </h2>
                    <p className="mt-1 text-xs text-foreground/50">{cert.issuer}</p>
                  </div>
                  <Badge variant="outline">{cert.date}</Badge>
                </motion.button>
              );
            })}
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

      {/* Certificate modal */}
      <Modal
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold/10">
                <Trophy className="h-7 w-7 text-gold" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{selected.issuer}</p>
                <p className="text-xs text-foreground/50">{selected.date}</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-foreground/70">
              {selected.description}
            </p>

            {selected.verifyLink && (
              <a
                href={selected.verifyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-gold transition-colors duration-300 hover:text-gold/80"
              >
                Verify Certificate
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            )}
          </div>
        )}
      </Modal>
    </SceneContainer>
  );
}