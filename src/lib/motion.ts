import type { Variants } from "framer-motion";

/**
 * Cinematic Motion System — Phase 1A
 * Realistic easing: cubic-bezier curves for premium feel
 */

export const cinematicEase = [0.22, 1, 0.36, 1];
export const cinematicEaseIn = [0.4, 0, 0.2, 1];
export const cinematicEaseInOut = [0.4, 0, 0.2, 1];

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const scaleReveal: Variants = {
  hidden: { opacity: 0, scale: 1.1 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1, ease: cinematicEase },
  },
};

export const depthEntrance: Variants = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 1, ease: cinematicEase },
  },
};

export const directionalWipe: Variants = {
  hidden: { opacity: 0, x: -100, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const blurReveal: Variants = {
  hidden: { opacity: 0, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const spotlightReveal: Variants = {
  hidden: { opacity: 0, scale: 0.9, filter: "brightness(0.5)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "brightness(1)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const cameraPush: Variants = {
  hidden: { opacity: 0, scale: 1.2 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const parallaxBack: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 0.6,
    y: 0,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const parallaxMid: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 0.8,
    y: 0,
    transition: { duration: 1, ease: cinematicEase },
  },
};

export const parallaxFront: Variants = {
  hidden: { opacity: 0, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const lightStreak: Variants = {
  hidden: { opacity: 0, x: "-100%", filter: "blur(30px)" },
  visible: {
    opacity: [0, 0.4, 0],
    x: "100%",
    filter: "blur(30px)",
    transition: {
      duration: 2.5,
      ease: "linear",
    },
  },
};

export const ambientGlow: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 2,
      ease: cinematicEase,
    },
  },
};

export const exitFade: Variants = {
  exit: { opacity: 0, transition: { duration: 0.4, ease: cinematicEaseIn } },
};

export const exitSlideLeft: Variants = {
  exit: {
    opacity: 0,
    x: -100,
    transition: { duration: 0.5, ease: cinematicEaseIn },
  },
};

export const exitSlideRight: Variants = {
  exit: {
    opacity: 0,
    x: 100,
    transition: { duration: 0.5, ease: cinematicEaseIn },
  },
};

export const exitZoom: Variants = {
  exit: {
    opacity: 0,
    scale: 1.1,
    transition: { duration: 0.5, ease: cinematicEaseIn },
  },
};

// Phase 1D — Bus

export const busEnter: Variants = {
  hidden: { opacity: 0, x: -400, scale: 0.9 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const busStop: Variants = {
  hidden: { x: 0 },
  visible: {
    x: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const headlightGlow: Variants = {
  hidden: { opacity: 0, scale: 0.8, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const roadReveal: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1, ease: cinematicEase },
  },
};

export const environmentParallax: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const busSceneTextReveal: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const busSceneCtaReveal: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

// Phase 1E — Tunnel

export const tunnelExitReveal: Variants = {
  hidden: { opacity: 0, scale: 0.3, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 2.5, ease: cinematicEase },
  },
};

export const tunnelLightPass: Variants = {
  hidden: { opacity: 0, y: -100, scale: 0.8 },
  visible: {
    opacity: [0, 1, 0],
    y: 100,
    scale: [0.8, 1.2, 1],
    transition: {
      duration: 1.2,
      ease: "easeInOut",
    },
  },
};

export const tunnelWallReveal: Variants = {
  hidden: { opacity: 0, scaleX: 0.8 },
  visible: {
    opacity: 0.15,
    scaleX: 1,
    transition: { duration: 1.5, ease: cinematicEase },
  },
};

export const tunnelFloorReveal: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const tunnelForwardMotion: Variants = {
  hidden: { scale: 0.9, opacity: 0.5 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 2, ease: cinematicEase },
  },
};

export const tunnelTextReveal: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(15px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1, ease: cinematicEase },
  },
};

export const tunnelCtaReveal: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const tunnelExitTransition: Variants = {
  hidden: { opacity: 0, scale: 1.3, filter: "blur(30px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

// Phase 1F — Trophy Room

export const trophyRoomEnter: Variants = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const trophySpotlight: Variants = {
  hidden: { opacity: 0, scale: 0.8, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const trophyCardHover = {
  scale: 1.05,
  y: -8,
  rotateX: 5,
  rotateY: 0,
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1],
  },
};

export const trophyCardBase = {
  scale: 1,
  y: 0,
  rotateX: 0,
  rotateY: 0,
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1],
  },
};

export const trophyPedestal: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const trophyReveal: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const trophyTextReveal: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const trophyCtaReveal: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const trophyModalEnter: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: cinematicEase },
  },
};

export const trophyBackdropEnter: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3, ease: cinematicEase },
  },
};

// Phase 1G — Locker Room

export const lockerRoomEnter: Variants = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const lockerReveal: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const lockerHover = {
  scale: 1.03,
  y: -4,
  rotateX: 3,
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1],
  },
};

export const lockerBase = {
  scale: 1,
  y: 0,
  rotateX: 0,
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1],
  },
};

export const lockerOpen = {
  scale: 1.05,
  y: -8,
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1],
  },
};

export const lockerTextReveal: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const lockerCtaReveal: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const lockerModalEnter: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: cinematicEase },
  },
};

// Phase 1H — Player Tunnel

export const playerTunnelEnter: Variants = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const timelineNodeReveal: Variants = {
  hidden: { opacity: 0, scale: 0.5, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const timelineLineReveal: Variants = {
  hidden: { scaleY: 0 },
  visible: {
    scaleY: 1,
    transition: { duration: 1.5, ease: cinematicEase },
  },
};

export const milestoneReveal: Variants = {
  hidden: { opacity: 0, x: -30, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const milestoneYearReveal: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const milestoneTitleReveal: Variants = {
  hidden: { opacity: 0, y: 15, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: cinematicEase },
  },
};

export const milestoneDescReveal: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const stadiumLightReveal: Variants = {
  hidden: { opacity: 0, scale: 0.3, filter: "blur(30px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 2, ease: cinematicEase },
  },
};

export const playerTunnelCtaReveal: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: cinematicEase },
  },
};

export const quoteReveal: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1, ease: cinematicEase },
  },
};

// Phase 1I — Stadium specific variants

export const stadiumEnter: Variants = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 1.2, ease: cinematicEase },
  },
};

export const floodlightReveal: Variants = {
  hidden: { opacity: 0, scale: 0.8, filter: "blur(20px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const pitchReveal: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1, ease: cinematicEase },
  },
};

export const standsReveal: Variants = {
  hidden: { opacity: 0, scaleX: 0.9 },
  visible: {
    opacity: 0.3,
    scaleX: 1,
    transition: { duration: 1.5, ease: cinematicEase },
  },
};

export const hudReveal: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: cinematicEase, delay: 0.5 },
  },
};

export const sectionReveal: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: cinematicEase },
  },
};

export const scoreboardReveal: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1, ease: cinematicEase, delay: 0.3 },
  },
};

export const navItemHover = {
  scale: 1.05,
  y: -2,
  transition: {
    duration: 0.3,
    ease: [0.22, 1, 0.36, 1],
  },
};