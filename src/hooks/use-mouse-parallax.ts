"use client";

import { useEffect, useCallback } from "react";
import { useMotionValue, useSpring } from "framer-motion";

/**
 * Cinematic mouse parallax — Phase 1C
 * Returns MotionValues for smooth framerate-independent parallax.
 * Respects reduced motion and touch devices.
 */

export function useMouseParallax(intensity = 0.02) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { damping: 50, stiffness: 400 });
  const smoothY = useSpring(mouseY, { damping: 50, stiffness: 400 });

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const { clientX, clientY } = event;
    const { innerWidth, innerHeight } = window;
    mouseX.set(((clientX / innerWidth) - 0.5) * 2 * intensity * 100);
    mouseY.set(((clientY / innerHeight) - 0.5) * 2 * intensity * 100);
  }, [mouseX, mouseY, intensity]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouchDevice = "ontouchstart" in window;

    if (prefersReducedMotion || isTouchDevice) {
      return;
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [handleMouseMove]);

  return { x: smoothX, y: smoothY };
}
