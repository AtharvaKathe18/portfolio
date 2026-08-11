"use client";

import { useEffect, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { ArrowRight, Bus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";
import {
  busEnter,
  busSceneCtaReveal,
  busSceneTextReveal,
  headlightGlow,
  roadReveal,
} from "@/lib/motion";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";

interface BusSceneProps {
  onContinue: () => void;
}

/**
 * BusScene — scene 2 "Bus Arrival" (docs/06_SCENES.md).
 * Cinematic team-bus arrival with layered environment, headlights, and parallax.
 */
export function BusScene({ onContinue }: BusSceneProps) {
  const [canContinue, setCanContinue] = useState(false);
  const [headlightsOn, setHeadlightsOn] = useState(false);

  // Enable Continue after cinematic sequence (~3.5s)
  useEffect(() => {
    const continueTimer = setTimeout(() => setCanContinue(true), 3500);
    const headlightTimer = setTimeout(() => setHeadlightsOn(true), 1800);
    return () => {
      clearTimeout(continueTimer);
      clearTimeout(headlightTimer);
    };
  }, []);

  // Mouse parallax for depth (subtle)
  const mouse = useMouseParallax(0.01);
  const bgX = useTransform(mouse.x, (val) => val * 0.3);
  const bgY = useTransform(mouse.y, (val) => val * 0.3);
  const midX = useTransform(mouse.x, (val) => val * 0.5);
  const midY = useTransform(mouse.y, (val) => val * 0.5);

  return (
    <SceneContainer sectionId="bus" label="Bus arrival scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16">
        {/* ========== BACKGROUND — distant stadium atmosphere ========== */}
        <motion.div
          aria-hidden
          style={{ x: bgX, y: bgY }}
          className="pointer-events-none absolute inset-0"
        >
          {/* Distant stadium glow */}
          <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.06] blur-3xl sm:h-[40rem] sm:w-[40rem]" />
          {/* Subtle floodlight impression */}
          <div className="absolute left-1/4 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute right-1/4 top-0 h-48 w-48 translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
        </motion.div>

        {/* ========== MIDGROUND — distant buildings/silhouette ========== */}
        <motion.div
          aria-hidden
          style={{ x: midX, y: midY }}
          className="pointer-events-none absolute inset-0"
        >
          {/* Subtle horizon line */}
          <div className="absolute bottom-1/3 left-0 h-px w-full bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
          {/* Distant small lights */}
          <div className="absolute bottom-1/3 left-[20%] h-1 w-1 rounded-full bg-gold/40" />
          <div className="absolute bottom-1/3 left-[40%] h-1 w-1 rounded-full bg-gold/30" />
          <div className="absolute bottom-1/3 right-[30%] h-1 w-1 rounded-full bg-gold/40" />
          <div className="absolute bottom-1/3 right-[15%] h-1 w-1 rounded-full bg-gold/30" />
        </motion.div>

        {/* ========== FOREGROUND — road surface ========== */}
        <motion.div
          variants={roadReveal}
          initial="hidden"
          animate="visible"
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
        >
          {/* Road surface */}
          <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          {/* Road center line (subtle) */}
          <div className="absolute bottom-8 left-1/2 h-16 w-px -translate-x-1/2 bg-gold/20" />
          {/* Headlight reflection on road (appears when headlights on) */}
          <motion.div
            animate={{ opacity: headlightsOn ? 0.6 : 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-1/2 h-32 w-[120%] -translate-x-1/2 bg-gradient-to-t from-gold/10 to-transparent blur-2xl"
          />
        </motion.div>

        {/* ========== BUS — main focal point ========== */}
        <motion.div
          variants={busEnter}
          initial="hidden"
          animate="visible"
          className="relative z-10"
        >
          {/* Bus card */}
          <div className="relative">
            <div className="card-glass flex h-40 w-72 items-center justify-center rounded-2xl sm:h-48 sm:w-96">
              <Bus className="h-16 w-16 text-gold sm:h-20 sm:w-20" aria-hidden />
            </div>

            {/* Bus shadow/reflection */}
            <div className="absolute -bottom-3 left-1/2 h-3 w-56 -translate-x-1/2 rounded-full bg-black/50 blur-md" />

            {/* Headlights — appear as bus arrives */}
            <motion.div
              variants={headlightGlow}
              initial="hidden"
              animate={headlightsOn ? "visible" : "hidden"}
              className="pointer-events-none absolute -bottom-6 left-1/2 h-16 w-[140%] -translate-x-1/2"
            >
              <div className="h-full w-full rounded-full bg-gradient-to-t from-gold/20 via-gold/10 to-transparent blur-2xl" />
            </motion.div>
          </div>
        </motion.div>

        {/* ========== TEXT — reveals after bus stops ========== */}
        <motion.div
          variants={busSceneTextReveal}
          initial="hidden"
          animate="visible"
          className="mt-12 text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Scene 01
          </p>
          <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            My Journey
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
            Every great career starts with a single ride. This is mine.
          </p>
        </motion.div>

        {/* ========== CONTINUE CTA ========== */}
        <motion.div
          variants={busSceneCtaReveal}
          initial="hidden"
          animate={canContinue ? "visible" : "hidden"}
          className="mt-12"
        >
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="relative"
          >
            {/* Light sweep on CTA */}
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
      </div>
    </SceneContainer>
  );
}