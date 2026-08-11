"use client";

import { useState } from "react";
import { motion, useTransform } from "framer-motion";
import { ExternalLink, FileText, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SceneContainer } from "@/components/layout/scene-container";
import { getIcon } from "@/lib/icons";
import {
  staggerContainer,
  trophyCardBase,
  trophyCardHover,
  trophyCtaReveal,
  trophyModalEnter,
  trophyPedestal,
  trophyRoomEnter,
  trophySpotlight,
  trophyTextReveal,
} from "@/lib/motion";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";
import certificates from "@/data/certificates.json";
import type { Certificate } from "@/types";

interface TrophyRoomSceneProps {
  onContinue: () => void;
}

/**
 * TrophyRoomScene — scene 4 "Trophy Room" (docs/06_SCENES.md).
 * Cinematic trophy cabinet with spotlight effects, depth, and hover interactions.
 */
export function TrophyRoomScene({ onContinue }: TrophyRoomSceneProps) {
  const [selected, setSelected] = useState<Certificate | null>(null);

  // Mouse parallax for depth
  const mouse = useMouseParallax(0.01);
  const bgX = useTransform(mouse.x, (val) => val * 0.4);
  const bgY = useTransform(mouse.y, (val) => val * 0.4);

  return (
    <SceneContainer sectionId="trophy-room" label="Trophy room scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
        {/* ========== BACKGROUND — trophy room atmosphere ========== */}
        <motion.div
          aria-hidden
          style={{ x: bgX, y: bgY }}
          className="pointer-events-none absolute inset-0"
        >
          {/* Room ambient glow */}
          <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.04] blur-3xl sm:h-[40rem] sm:w-[40rem]" />
          {/* Subtle wall texture */}
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
        </motion.div>

        {/* ========== SPOTLIGHT BEAMS — atmospheric ========== */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          variants={trophySpotlight}
          initial="hidden"
          animate="visible"
        >
          {/* Left spotlight beam */}
          <div className="absolute left-[20%] top-0 h-full w-32 bg-gradient-to-b from-gold/[0.03] to-transparent blur-2xl" />
          {/* Right spotlight beam */}
          <div className="absolute right-[20%] top-0 h-full w-32 bg-gradient-to-b from-gold/[0.03] to-transparent blur-2xl" />
        </motion.div>

        {/* ========== CONTENT ========== */}
        <motion.div
          variants={trophyRoomEnter}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-5xl"
        >
          {/* Header */}
          <motion.div
            variants={trophyTextReveal}
            initial="hidden"
            animate="visible"
            className="text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Scene 03
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Trophy Room
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
              Featured Certifications. Click a trophy to see the details and download the PDF.
            </p>
          </motion.div>

          {/* Trophy cabinet — staggered reveal */}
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
                  variants={trophyPedestal}
                  whileHover={trophyCardHover}
                  whileTap={trophyCardBase}
                  type="button"
                  onClick={() => setSelected(cert)}
                  className="group relative flex flex-col items-center gap-3 rounded-2xl bg-white/[0.02] p-6 text-center backdrop-blur-sm transition-all duration-300 hover:border-gold/40 hover:bg-gold/[0.03] sm:p-8"
                  style={{
                    transformStyle: "preserve-3d",
                    perspective: "1000px",
                  }}
                >
                  {/* Spotlight effect on hover */}
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-gold/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      filter: "blur(20px)",
                    }}
                  />

                  {/* Trophy icon with pedestal */}
                  <div className="relative">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/10 transition-all duration-300 group-hover:bg-gold/20 group-hover:shadow-lg group-hover:shadow-gold/20 sm:h-20 sm:w-20">
                      <Icon className="h-8 w-8 text-gold sm:h-10 sm:w-10" aria-hidden />
                    </div>
                    {/* Pedestal base */}
                    <div className="absolute -bottom-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-gold/20 transition-all duration-300 group-hover:w-12 group-hover:bg-gold/30" />
                  </div>

                  {/* Title */}
                  <div>
                    <h2 className="font-heading text-sm font-semibold text-foreground transition-all duration-300 group-hover:text-gold sm:text-base">
                      {cert.title}
                    </h2>
                    <p className="mt-1 text-xs text-foreground/50">{cert.issuer}</p>
                  </div>

                  {/* Date badge */}
                  <Badge variant="outline">{cert.date}</Badge>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Continue CTA */}
          <motion.div
            variants={trophyCtaReveal}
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
                <ExternalLink className="h-4 w-4" aria-hidden />
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Certificate detail modal */}
      <Modal
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
        className="max-w-2xl"
      >
        {selected && (
          <motion.div
            variants={trophyModalEnter}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Trophy header */}
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold/10">
                <Trophy className="h-7 w-7 text-gold" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{selected.issuer}</p>
                <p className="text-xs text-foreground/50">{selected.date}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm leading-relaxed text-foreground/70">
              {selected.description}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              {selected.pdf && (
                <Button asChild variant="outline" size="sm">
                  <a href={selected.pdf} target="_blank" rel="noopener noreferrer">
                    <FileText className="h-4 w-4" aria-hidden />
                    View Certificate PDF
                  </a>
                </Button>
              )}
              {selected.verifyLink && (
                <Button asChild size="sm">
                  <a
                    href={selected.verifyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Verify Certificate
                    <ExternalLink className="h-4 w-4" aria-hidden />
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