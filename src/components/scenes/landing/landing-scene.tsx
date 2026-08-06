import { SceneContainer } from "@/components/layout/scene-container";
import { LandingHero } from "@/components/scenes/landing/landing-hero";

/**
 * LandingScene — scene 1 "Landing" (docs/06_SCENES.md, docs/12_DEVELOPMENT_ROADMAP.md Sprint 1).
 * Server component composing the shared container with the hero client component.
 */
export function LandingScene() {
  return (
    <SceneContainer sectionId="landing" label="Landing scene" className="min-h-dvh">
      <LandingHero />
    </SceneContainer>
  );
}