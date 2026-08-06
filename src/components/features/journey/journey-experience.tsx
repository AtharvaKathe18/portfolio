"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { BusScene } from "@/components/scenes/bus/bus-scene";
import { TunnelScene } from "@/components/scenes/tunnel/tunnel-scene";
import { TrophyRoomScene } from "@/components/scenes/trophy-room/trophy-room-scene";
import { LockerRoomScene } from "@/components/scenes/locker-room/locker-room-scene";
import { PlayerTunnelScene } from "@/components/scenes/player-tunnel/player-tunnel-scene";
import { StadiumScene } from "@/components/scenes/stadium/stadium-scene";

type JourneyStep = "bus" | "tunnel" | "trophy" | "locker" | "player-tunnel" | "stadium";

const stepOrder: JourneyStep[] = [
  "bus",
  "tunnel",
  "trophy",
  "locker",
  "player-tunnel",
  "stadium",
];

const stepLabels: Record<JourneyStep, string> = {
  bus: "Bus",
  tunnel: "Tunnel",
  trophy: "Trophy Room",
  locker: "Locker Room",
  "player-tunnel": "Player Tunnel",
  stadium: "Stadium",
};

/**
 * JourneyExperience — orchestrates the scene flow (docs/06_SCENES.md).
 * Manages current step, transitions between scenes, and progress indicator.
 */
export function JourneyExperience() {
  const [currentStep, setCurrentStep] = useState<JourneyStep>("bus");

  const currentIndex = stepOrder.indexOf(currentStep);
  const progress = ((currentIndex + 1) / stepOrder.length) * 100;

  const handleContinue = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < stepOrder.length) {
      setCurrentStep(stepOrder[nextIndex]);
    }
  };

  return (
    <div className="relative">
      {/* Progress indicator */}
      <div className="sticky top-16 z-40 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-2">
            {stepOrder.map((step, index) => (
              <div
                key={step}
                className="flex flex-1 flex-col gap-1"
                aria-label={`${stepLabels[step]} step`}
              >
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={false}
                    animate={{
                      width: index <= currentIndex ? "100%" : "0%",
                    }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="h-full rounded-full bg-gold"
                  />
                </div>
                <span
                  className={`hidden text-[10px] font-medium uppercase tracking-wider sm:block ${
                    index === currentIndex ? "text-gold" : "text-foreground/40"
                  }`}
                >
                  {stepLabels[step]}
                </span>
              </div>
            ))}
          </div>
          <span className="shrink-0 text-xs font-medium text-foreground/50">
            {Math.round(progress)}%
          </span>
        </div>
      </div>

      {/* Scene transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          {currentStep === "bus" && <BusScene onContinue={handleContinue} />}
          {currentStep === "tunnel" && <TunnelScene onContinue={handleContinue} />}
          {currentStep === "trophy" && <TrophyRoomScene onContinue={handleContinue} />}
          {currentStep === "locker" && <LockerRoomScene onContinue={handleContinue} />}
          {currentStep === "player-tunnel" && (
            <PlayerTunnelScene onContinue={handleContinue} />
          )}
          {currentStep === "stadium" && <StadiumScene />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}