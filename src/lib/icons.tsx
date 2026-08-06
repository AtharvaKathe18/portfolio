import {
  Award,
  Briefcase,
  Cloud,
  Code,
  Container,
  Database,
  Flag,
  Github,
  GraduationCap,
  Linkedin,
  Mic,
  Trophy,
  Twitter,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon registry — maps string keys from JSON data to Lucide components.
 * Keeps data files serializable while enabling dynamic icon rendering.
 */
const iconRegistry: Record<string, LucideIcon> = {
  award: Award,
  briefcase: Briefcase,
  cloud: Cloud,
  code: Code,
  container: Container,
  database: Database,
  github: Github,
  graduation: GraduationCap,
  linkedin: Linkedin,
  mic: Mic,
  stadium: Flag,
  trophy: Trophy,
  twitter: Twitter,
  users: Users,
};

export function getIcon(name: string): LucideIcon {
  return iconRegistry[name] ?? Code;
}