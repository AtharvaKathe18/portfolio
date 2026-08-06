import type { Metadata } from "next";

import { JourneyExperience } from "@/components/features/journey/journey-experience";

export const metadata: Metadata = {
  title: "The Journey",
  description:
    "An interactive football-inspired journey through a software engineering career — from the bus to the main stadium.",
};

/**
 * /journey — Main Experience (docs/10_ROUTING.md)
 * Orchestrates the scene flow: Bus → Tunnel → Trophy Room → Locker Room → Player Tunnel → Stadium.
 */
export default function JourneyPage() {
  return <JourneyExperience />;
}