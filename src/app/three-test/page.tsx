"use client";

import { ThreeExperience } from "@/components/three/ThreeExperience";

export default function ThreeTestPage() {
  return <ThreeExperience onReturn={() => window.history.back()} />;
}