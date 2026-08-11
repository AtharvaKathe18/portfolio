/**
 * Typed data models — docs/08_DATA_MODELS.md
 */

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription: string;
  tech: string[];
  github?: string;
  demo?: string;
  image: string;
  screenshots?: string[];
  featured: boolean;
  year: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  verifyLink?: string;
  pdf?: string;
  icon: string;
}

export interface TimelineEntry {
  id: string;
  year: string;
  title: string;
  description: string;
  icon: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number;
  category: "frontend" | "backend" | "tools" | "other";
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  highlights: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface Hackathon {
  id: string;
  name: string;
  year: string;
  position: string;
  description: string;
  tech: string[];
}

export interface AboutInfo {
  name: string;
  role: string;
  location: string;
  email: string;
  phone?: string;
  bio: string;
  highlights: string[];
}

export interface SocialLink {
  label: string;
  href: string;
  icon: string;
}

export interface NavigationItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteConfig {
  siteName: string;
  tagline: string;
  description: string;
  socials: SocialLink[];
}

export interface JourneyStep {
  id: string;
  label: string;
  description: string;
}