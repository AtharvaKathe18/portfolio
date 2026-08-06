"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";

interface PlayerTunnelSceneProps {
  onContinue: () => void;
}

/**
 * PlayerTunnelScene — scene 6 "Player Tunnel" (docs/06_SCENES.md).
 * Motivational quote scene before entering the main stadium.
 */
export function PlayerTunnelScene({ onContinue }: PlayerTunnelSceneProps) {
  return (
    <SceneContainer sectionId="player-tunnel" label="Player tunnel scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16">
        {/* Dark gradient background */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-black via-background to-black"
        />

        {/* Center glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10 max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Scene 05
          </p>

          <blockquote className="mt-8">
            <p className="font-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              &ldquo;My biggest competition is yesterday.&rdquo;
            </p>
          </blockquote>

          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-foreground/60 sm:text-base">
            Every day is a chance to be better than the version of yourself that
            stepped onto the pitch before.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="relative z-10 mt-12"
        >
          <Button onClick={onContinue} size="lg">
            Enter The Stadium
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </motion.div>
      </div>
    </SceneContainer>
  );
}