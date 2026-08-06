import type { SiteConfig } from "@/types";

/**
 * Site-wide configuration — single source of truth.
 */
export const siteConfig: SiteConfig = {
  siteName: "THE JOURNEY",
  tagline: "Software Engineer · Builder · Problem Solver",
  description:
    "An interactive, football-inspired portfolio experience exploring a software engineering journey — scene by scene.",
  socials: [
    { label: "GitHub", href: "https://github.com/yourusername", icon: "github" },
    { label: "LinkedIn", href: "https://linkedin.com/in/yourusername", icon: "linkedin" },
    { label: "Twitter", href: "https://twitter.com/yourusername", icon: "twitter" },
  ],
};