# Manasi Kathe — Biotechnology Portfolio

An immersive biotechnology and molecular biology portfolio featuring an interactive Three.js DNA double helix, animated research sections, scientific project imagery and a responsive layout.

## Technology

- Next.js 15 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Three.js, React Three Fiber and Drei for the interactive molecular scene
- Framer Motion for transitions and section animations
- Lucide icons

## Getting Started

```bash
pnpm install
pnpm dev
```

Production checks:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Portfolio Content

Content is maintained in `src/data/`:

- `about.json` — biography, education and highlights
- `experience.json` — research placements and internships
- `projects.json` — nanoparticle, AMD and PGPR projects
- `skills.json` — laboratory, molecular biology and clinical research skills
- `timeline.json` — education and research milestones
- `certificates.json` and `achievements.json` — training and academic credentials
- `site.ts` — website title, description and social links

## Deployment

The project is configured for a standard Next.js deployment (for example, Vercel). Add verified public contact and social links to `src/data/about.json` and `src/data/site.ts` before publishing them.
