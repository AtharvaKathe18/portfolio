"use client";

import { useState } from "react";
import { motion, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";
import {
  milestoneDescReveal,
  milestoneReveal,
  milestoneTitleReveal,
  milestoneYearReveal,
  playerTunnelCtaReveal,
  playerTunnelEnter,
  quoteReveal,
  stadiumLightReveal,
  timelineLineReveal,
  timelineNodeReveal,
} from "@/lib/motion";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";
import timeline from "@/data/timeline.json";

interface TimelineItem {
  year: string;
  title: string;
  description: string;
}

interface PlayerTunnelSceneProps {
  onContinue: () => void;
}

/**
 * PlayerTunnelScene — scene 6 "Player Tunnel" (docs/06_SCENES.md).
 * Cinematic career journey timeline with tunnel environment and stadium destination.
 */
export function PlayerTunnelScene({ onContinue }: PlayerTunnelSceneProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Mouse parallax for depth
  const mouse = useMouseParallax(0.01);
  const bgX = useTransform(mouse.x, (val) => val * 0.3);
  const bgY = useTransform(mouse.y, (val) => val * 0.3);

  const goTo = (index: number) => {
    if (index >= 0 && index < timeline.length) {
      setActiveIndex(index);
    }
  };

  return (
    <SceneContainer sectionId="player-tunnel" label="Player tunnel scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
        {/* ========== BACKGROUND — tunnel atmosphere ========== */}
        <motion.div
          aria-hidden
          style={{ x: bgX, y: bgY }}
          className="pointer-events-none absolute inset-0"
        >
          {/* Tunnel ambient glow */}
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
        </motion.div>

        {/* ========== DISTANT STADIUM LIGHT ========== */}
        <motion.div
          variants={stadiumLightReveal}
          initial="hidden"
          animate="visible"
          className="pointer-events-none absolute left-1/2 top-[15%] h-32 w-32 -translate-x-1/2 sm:h-48 sm:w-48"
        >
          <div className="absolute inset-0 rounded-full bg-gold/30 blur-3xl" />
          <div className="absolute inset-4 rounded-full bg-gold/40 blur-2xl" />
          <div className="absolute inset-8 rounded-full bg-gold/50 blur-xl" />
        </motion.div>

        {/* ========== CONTENT ========== */}
        <motion.div
          variants={playerTunnelEnter}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-5xl"
        >
          {/* Header */}
          <motion.div
            variants={quoteReveal}
            initial="hidden"
            animate="visible"
            className="text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Scene 05
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              The Journey
            </h1>
          </motion.div>

          {/* Timeline container */}
          <div className="mt-12 relative">
            {/* Central timeline line */}
            <motion.div
              variants={timelineLineReveal}
              initial="hidden"
              animate="visible"
              className="absolute left-8 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-gold/20 via-gold/10 to-transparent sm:left-1/2"
            />

            {/* Milestones */}
            <div className="space-y-8 sm:space-y-12">
              {timeline.map((item: TimelineItem, index: number) => {
                const isActive = index === activeIndex;
                const isPast = index < activeIndex;

                return (
                  <motion.div
                    key={index}
                    variants={milestoneReveal}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.8 + index * 0.2 }}
                    className={`relative flex items-start gap-6 sm:gap-8 ${
                      index % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
                    }`}
                  >
                    {/* Timeline node */}
                    <motion.div
                      variants={timelineNodeReveal}
                      initial="hidden"
                      animate={isActive ? "visible" : "hidden"}
                      className="absolute left-8 top-0 h-4 w-4 -translate-x-1/2 rounded-full bg-gold/40 shadow-lg shadow-gold/20 sm:left-1/2"
                    >
                      <div className="h-full w-full rounded-full bg-gold/60" />
                    </motion.div>

                    {/* Milestone content */}
                    <div
                      className={`relative z-10 flex-1 pl-16 sm:pl-0 ${
                        index % 2 === 0 ? "sm:pr-16" : "sm:pl-16"
                      }`}
                    >
                      <motion.div
                        variants={milestoneYearReveal}
                        initial="hidden"
                        animate="visible"
                        transition={{ delay: 0.8 + index * 0.2 }}
                        className="font-heading text-2xl font-bold text-gold/60 sm:text-3xl"
                      >
                        {item.year}
                      </motion.div>

                      <motion.div
                        variants={milestoneTitleReveal}
                        initial="hidden"
                        animate="visible"
                        transition={{ delay: 0.9 + index * 0.2 }}
                        className="mt-2"
                      >
                        <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                          {item.title}
                        </h3>
                      </motion.div>

                      <motion.div
                        variants={milestoneDescReveal}
                        initial="hidden"
                        animate="visible"
                        transition={{ delay: 1.0 + index * 0.2 }}
                        className="mt-2 text-sm leading-relaxed text-foreground/60 sm:text-base"
                      >
                        {item.description}
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Progress indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.5 }}
            className="mt-12 text-center text-xs font-medium text-foreground/40"
          >
            {String(activeIndex + 1).padStart(2, "0")} / {String(timeline.length).padStart(2, "0")}
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.5 }}
            className="mt-6 flex items-center justify-center gap-4"
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => goTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="disabled:opacity-30"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => goTo(activeIndex + 1)}
              disabled={activeIndex === timeline.length - 1}
              className="disabled:opacity-30"
            >
              Next
            </Button>
          </motion.div>

          {/* Continue CTA */}
          <motion.div
            variants={playerTunnelCtaReveal}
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
                Enter The Stadium
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </SceneContainer>
  );
}