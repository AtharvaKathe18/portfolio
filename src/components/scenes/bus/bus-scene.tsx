"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Bus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";

interface BusSceneProps {
  onContinue: () => void;
}

/**
 * BusScene — scene 2 "Bus Arrival" (docs/06_SCENES.md).
 * Minimal bus illustration slides in, text appears, then Continue after 3s.
 */
export function BusScene({ onContinue }: BusSceneProps) {
  const [canContinue, setCanContinue] = useState(false);

  // Enable Continue after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => setCanContinue(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SceneContainer sectionId="bus" label="Bus arrival scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16">
        {/* Ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-gold/5 blur-3xl"
        />

        {/* Bus illustration */}
        <motion.div
          initial={{ opacity: 0, x: -120 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative"
        >
          <div className="card-glass flex h-40 w-72 items-center justify-center rounded-2xl sm:h-48 sm:w-96">
            <Bus className="h-16 w-16 text-gold sm:h-20 sm:w-20" aria-hidden />
          </div>
          <div className="absolute -bottom-3 left-1/2 h-3 w-56 -translate-x-1/2 rounded-full bg-black/50 blur-md" />
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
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

        {/* Continue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: canContinue ? 1 : 0 }}
          transition={{ duration: 0.5 }}
          className="mt-12"
        >
          <Button onClick={onContinue} size="lg" disabled={!canContinue}>
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </motion.div>
      </div>
    </SceneContainer>
  );
}