import type { NavigationItem } from "@/types";

/**
 * Primary navigation — docs/10_ROUTING.md
 *
 * /            Landing
 * /journey     Main Experience (Bus → Tunnel → Trophy Room → Locker Room → Player Tunnel → Stadium)
 * /contact     Contact
 */
export const navigationItems: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "The Journey", href: "/journey" },
  { label: "Contact", href: "/contact" },
];

/**
 * Stadium dashboard section navigation (in-page anchors).
 */
export const stadiumSections: NavigationItem[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Timeline", href: "#timeline" },
  { label: "Projects", href: "#projects" },
  { label: "Hackathons", href: "#hackathons" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];