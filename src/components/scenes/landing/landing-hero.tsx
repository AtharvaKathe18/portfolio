"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

/**
 * LandingHero — brand-focused hero for the Landing scene.
 * Subtle staggered fade-up entrance (docs/09_ANIMATION_GUIDE.md).
 */
export function LandingHero() {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
      {/* Premium stadium atmosphere using gradients only */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl sm:h-[40rem] sm:w-[40rem]" />
        <div className="absolute bottom-0 left-0 h-64 w-full bg-gradient-to-t from-gold/5 to-transparent" />
        <div className="absolute right-0 top-0 h-64 w-full bg-gradient-to-b from-gold/5 to-transparent" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative mx-auto w-full max-w-3xl text-center"
      >
        <motion.div variants={itemVariants}>
          <p className="card-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em] text-gold">
            Interactive Portfolio Experience
          </p>
        </motion.div>

        <motion.h1
          id="landing-heading"
          variants={itemVariants}
          className="mt-6 font-heading text-5xl font-bold uppercase tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          {siteConfig.siteName}
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mx-auto mt-4 max-w-xl font-heading text-lg font-medium text-gold/90 sm:text-xl"
        >
          {siteConfig.tagline}
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-foreground/70 sm:text-base"
        >
          {siteConfig.description}
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Button asChild size="lg">
            <Link href="/journey">
              Start Journey
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}