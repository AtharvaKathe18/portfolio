/** Canonical professional portfolio destinations, shared with stadium links. */
export const portfolioSections = ["projects", "skills", "experience", "certifications", "contact"] as const;
export type PortfolioSection = typeof portfolioSections[number];
export type PortfolioPageId = "profile" | PortfolioSection;

export const portfolioPageTitles: Record<PortfolioPageId, string> = {
  profile: "About",
  projects: "Projects",
  skills: "Skills",
  experience: "Experience & education",
  certifications: "Certifications & achievements",
  contact: "Contact",
};

export function isPortfolioSection(value: string): value is PortfolioSection {
  return portfolioSections.some(section => section === value);
}

export function portfolioHref(section?: string | null) {
  if (section === "awards" || section === "credentials") return "/portfolio/certifications";
  if (section && isPortfolioSection(section)) return `/portfolio/${section}`;
  return "/portfolio";
}
