"use client";

import { useEffect, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";
import {
  tunnelCtaReveal,
  tunnelExitReveal,
  tunnelFloorReveal,
  tunnelForwardMotion,
  tunnelLightPass,
  tunnelTextReveal,
  tunnelWallReveal,
} from "@/lib/motion";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";

interface TunnelSceneProps {
  onContinue: () => void;
}

/**
 * TunnelScene — scene 3 "Tunnel" (docs/06_SCENES.md).
 * Cinematic stadium tunnel with perspective depth, passing lights, and forward motion.
 */
export function TunnelScene({ onContinue }: TunnelSceneProps) {
  const [canContinue, setCanContinue] = useState(false);

  // Enable Continue after cinematic sequence (~4s)
  useEffect(() => {
    const timer = setTimeout(() => setCanContinue(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  // Subtle mouse parallax (reduced for tunnel)
  const mouse = useMouseParallax(0.008);
  const mouseX = useTransform(mouse.x, (val) => val * 0.3);
  const mouseY = useTransform(mouse.y, (val) => val * 0.3);

  return (
    <SceneContainer sectionId="tunnel" label="Tunnel scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16">
        {/* ========== TUNNEL PERSPECTIVE CONTAINER ========== */}
        <motion.div
          variants={tunnelForwardMotion}
          initial="hidden"
          animate="visible"
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
        >
          {/* ========== VANISHING POINT / EXIT LIGHT ========== */}
          <motion.div
            variants={tunnelExitReveal}
            initial="hidden"
            animate="visible"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ transform: "translate(-50%, -50%)" }}
          >
            {/* Distant stadium light */}
            <div className="relative h-32 w-32 sm:h-48 sm:w-48">
              <div className="absolute inset-0 rounded-full bg-gold/30 blur-3xl" />
              <div className="absolute inset-4 rounded-full bg-gold/40 blur-2xl" />
              <div className="absolute inset-8 rounded-full bg-gold/50 blur-xl" />
            </div>
          </motion.div>

          {/* ========== TUNNEL WALLS ========== */}
          <motion.div
            variants={tunnelWallReveal}
            initial="hidden"
            animate="visible"
            className="absolute inset-0"
            style={{ transform: "translateZ(-100px)" }}
          >
            {/* Left wall */}
            <div className="absolute left-0 top-0 h-full w-1/3 bg-gradient-to-r from-black via-black/80 to-transparent" />
            {/* Right wall */}
            <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-black via-black/80 to-transparent" />
            {/* Ceiling */}
            <div className="absolute left-0 top-0 h-1/3 w-full bg-gradient-to-b from-black via-black/60 to-transparent" />
          </motion.div>

          {/* ========== FLOOR ========== */}
          <motion.div
            variants={tunnelFloorReveal}
            initial="hidden"
            animate="visible"
            className="absolute inset-x-0 bottom-0 h-1/3"
            style={{ transform: "translateZ(-50px)" }}
          >
            {/* Floor surface */}
            <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
            {/* Perspective center line */}
            <div className="absolute bottom-0 left-1/2 h-full w-px -translate-x-1/2 bg-gradient-to-t from-gold/30 via-gold/10 to-transparent" />
            {/* Floor reflection from exit light */}
            <motion.div
              animate={{ opacity: [0, 0.3, 0.5] }}
              transition={{ duration: 3, ease: "easeInOut" }}
              className="absolute bottom-0 left-1/2 h-64 w-[80%] -translate-x-1/2 bg-gradient-to-t from-gold/10 to-transparent blur-3xl"
            />
          </motion.div>

          {/* ========== CEILING LIGHTS — PASSING OVERHEAD ========== */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <motion.div
              key={i}
              variants={tunnelLightPass}
              initial="hidden"
              animate="visible"
              transition={{ delay: 1.2 + i * 0.4 }}
              className="absolute left-1/2 h-2 w-16 -translate-x-1/2 rounded-full bg-gold/60 blur-sm"
              style={{
                top: `${20 + i * 8}%`,
                transform: "translateX(-50%)",
              }}
            />
          ))}

          {/* ========== SIDE LIGHTS ========== */}
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={`side-${i}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.4, 0.2] }}
              transition={{ duration: 1.5, delay: 1.5 + i * 0.3, ease: "easeInOut" }}
              className="absolute h-1 w-8 rounded-full bg-gold/40 blur-sm"
              style={{
                left: `${15 + i * 20}%`,
                top: "50%",
              }}
            />
          ))}
        </motion.div>

        {/* ========== FOREGROUND CONTENT ========== */}
        <motion.div
          style={{ x: mouseX, y: mouseY }}
          className="relative z-10 text-center"
        >
          {/* Text */}
          <motion.div
            variants={tunnelTextReveal}
            initial="hidden"
            animate="visible"
            className="text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Scene 02
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              The Tunnel
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
              Every player walks through the dark before stepping into the light.
            </p>
          </motion.div>

          {/* CTA */}
          <motion.div
            variants={tunnelCtaReveal}
            initial="hidden"
            animate={canContinue ? "visible" : "hidden"}
            className="mt-12"
          >
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative"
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
    </SceneContainer>
  );
}