import type { NavigationItem } from "@/types";

export const navigationItems: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Portfolio", href: "/journey?view=portfolio" },
  { label: "Penalty challenge", href: "/journey?view=play" },
  { label: "Contact", href: "/contact" },
];

export const stadiumSections: NavigationItem[] = [
  { label: "About", href: "#about" },
  { label: "Education", href: "#timeline" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certifications", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];
