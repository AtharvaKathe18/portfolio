import type { Metadata } from "next";
import { JourneyExperience } from "@/components/features/journey/journey-experience";

export const metadata: Metadata = {
  title: "Research Portfolio",
  description: "Explore Manasi Kathe's biotechnology education, research projects, laboratory experience and technical skills.",
};

export default function JourneyPage() {
  return <JourneyExperience />;
}