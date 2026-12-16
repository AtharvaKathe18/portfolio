"use client";

import Link from "next/link";
import { motion, useTransform, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";

const badgeVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8, filter: "brightness(0.5)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "brightness(1)",
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 },
  },
};

const titleVariants: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.45 },
  },
};

const taglineVariants: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.75 },
  },
};

const descriptionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.95 },
  },
};

const ctaVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 1.15 },
  },
};

const lightVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 1.0 },
  },
};

/**
 * LandingHero — cinematic opening sequence for the Landing scene.
 * Staged reveal: atmosphere → lights → badge → title → tagline → CTA.
 */
export function LandingHero() {
  const mouse = useMouseParallax(0.015);
  const { x: mouseX, y: mouseY } = mouse;

  const bgX = useTransform(mouseX, (val) => val * 0.7);
  const bgY = useTransform(mouseY, (val) => val * 0.7);
  const midX = useTransform(mouseX, (val) => val * 0.4);
  const midY = useTransform(mouseY, (val) => val * 0.4);
  const frontX = useTransform(mouseX, (val) => val * 0.2);
  const frontY = useTransform(mouseY, (val) => val * 0.2);

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
      {/* Background layer — night-match stadium atmosphere */}
      <motion.div
        aria-hidden
        style={{ x: bgX, y: bgY }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/[0.09] blur-3xl sm:h-[40rem] sm:w-[40rem]" />
        <div className="absolute bottom-0 left-0 h-64 w-full bg-gradient-to-t from-emerald-400/10 to-transparent" />
        <div className="absolute right-0 top-0 h-64 w-full bg-gradient-to-b from-gold/5 to-transparent" />
      </motion.div>

      {/* Midground — floodlights and pitch-side glow */}
      <motion.div
        aria-hidden
        style={{ x: midX, y: midY }}
        className="pointer-events-none absolute inset-0"
      >
        <motion.div
          variants={lightVariants}
          initial="hidden"
          animate="visible"
          className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300/20 blur-3xl sm:h-80 sm:w-80"
        />
        <div className="absolute left-1/2 top-1/3 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/10 blur-2xl" />
      </motion.div>

      {/* Foreground — content */}
      <motion.div
        style={{ x: frontX, y: frontY }}
        className="relative mx-auto w-full max-w-3xl text-center"
      >
        {/* Badge */}
        <motion.div variants={badgeVariants} initial="hidden" animate="visible">
          <div className="card-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em] text-gold">
            THE ROAD TO THE TOP  ·  A FOOTBALL CAREER JOURNEY
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          id="landing-heading"
          variants={titleVariants}
          initial="hidden"
          animate="visible"
          className="mt-6 font-heading text-5xl font-bold uppercase tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          {siteConfig.siteName}
        </motion.h1>

        {/* Tagline */}
        <motion.p
          variants={taglineVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto mt-4 max-w-xl font-heading text-lg font-medium text-gold/90 sm:text-xl"
        >
          {siteConfig.tagline}
        </motion.p>

        {/* Description */}
        <motion.p
          variants={descriptionVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-foreground/70 sm:text-base"
        >
          {siteConfig.description}
        </motion.p>

        {/* CTA */}
        <motion.div
          variants={ctaVariants}
          initial="hidden"
          animate="visible"
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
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
                delay: 1.4,
              }}
            />
            <Button
              asChild
              size="lg"
              className="relative overflow-hidden shadow-lg shadow-gold/10"
            >
              <Link href="/journey">
                Kick Off Career Mode
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}