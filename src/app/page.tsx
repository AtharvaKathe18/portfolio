import dynamic from "next/dynamic";

/**
 * Home — docs/10_ROUTING.md (`/` Landing)
 * The scene is lazy loaded per the performance rule in 13_AI_DEVELOPER_PROMPT.md.
 */
const LandingScene = dynamic(
  () =>
    import("@/components/scenes/landing/landing-scene").then(
      (mod) => mod.LandingScene
    ),
  {
    ssr: true,
  }
);

export default function HomePage() {
  return <LandingScene />;
}