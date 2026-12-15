import {
  Award,\n  Braces,
  Briefcase,
  Cloud,
  Code,
  Container,
  Database,
  Flag,
  FlaskConical,
  Github,\n  GitPullRequest,
  GraduationCap,
  Linkedin,
  Mic,
  Microscope,
  Trophy,\n  Server,\n  ShieldCheck,\n  Terminal,\n  Workflow,
  Twitter,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon registry — maps string keys from JSON data to Lucide components.
 * Keeps data files serializable while enabling dynamic icon rendering.
 */
const iconRegistry: Record<string, LucideIcon> = {
  award: Award,\n  braces: Braces,\n  "git-pull-request": GitPullRequest,\n  server: Server,\n  "shield-check": ShieldCheck,\n  terminal: Terminal,\n  workflow: Workflow,
  briefcase: Briefcase,
  cloud: Cloud,
  code: Code,
  container: Container,
  database: Database,
  github: Github,
  graduation: GraduationCap,
  "graduation-cap": GraduationCap,
  "flask-conical": FlaskConical,
  microscope: Microscope,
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