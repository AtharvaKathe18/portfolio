"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SceneContainer } from "@/components/layout/scene-container";

interface TunnelSceneProps {
  onContinue: () => void;
}

/**
 * TunnelScene — scene 3 "Tunnel" (docs/06_SCENES.md).
 * Dark corridor with light strips and a forward arrow.
 */
export function TunnelScene({ onContinue }: TunnelSceneProps) {
  return (
    <SceneContainer sectionId="tunnel" label="Tunnel scene" className="min-h-dvh">
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16">
        {/* Dark corridor background */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-black via-background to-black"
        />

        {/* Light strips */}
        <div aria-hidden className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-full w-full max-w-3xl items-center justify-between px-8 sm:px-16">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{ duration: 0.6, delay: i * 0.15, ease: "easeOut" }}
                className="h-40 w-1 rounded-full bg-gold/30 sm:h-64"
              />
            ))}
          </div>
        </div>

        {/* Center content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
          className="relative z-10 text-center"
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

        {/* Arrow */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1, ease: "easeOut" }}
          className="relative z-10 mt-12"
        >
          <Button onClick={onContinue} size="lg">
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </motion.div>

        {/* Decorative arrow pointing forward */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ArrowUpRight className="h-8 w-8 text-gold" />
        </motion.div>
      </div>
    </SceneContainer>
  );
}