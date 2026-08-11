import type { SiteConfig } from "@/types";

/**
 * Site-wide configuration — single source of truth.
 */
export const siteConfig: SiteConfig = {
  siteName: "THE JOURNEY",
  tagline: "Backend Engineering · Open Source · Problem Solver",
  description:
    "An interactive, football-inspired portfolio experience exploring the software engineering journey of Atharva Kathe — scene by scene.",
  socials: [
    { label: "GitHub", href: "https://github.com/AtharvaKathe18", icon: "github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/atharva-kathe-84a178325/", icon: "linkedin" },
  ],
};