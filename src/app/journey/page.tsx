import type { Metadata } from "next";
import { JourneyExperience } from "@/components/features/journey/journey-experience";

export const metadata: Metadata = {
  title: "Software Engineering Portfolio",
  description: "Explore Atharva Kathe's computer science education, backend projects, open-source contributions and technical skills.",
};

export default function JourneyPage() {
  return <JourneyExperience />;
}