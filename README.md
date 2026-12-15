# Atharva Kathe — Software Engineering Portfolio

An immersive software engineering portfolio featuring an interactive 3D network-infrastructure scene, backend and full-stack projects, open-source contributions, technical skills and selected certifications.

## Technology

- Next.js 15 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Three.js, React Three Fiber and Drei for the interactive 3D scene
- Framer Motion for transitions and section animations
- Lucide icons

## Getting Started

```bash
pnpm install
pnpm dev
```

Run production checks before deployment:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Portfolio Content

Content is maintained in `src/data/`:

- `about.json` — biography, education and highlights
- `experience.json` — open-source contributions
- `projects.json` — Zylem and the open-source organization recommender
- `skills.json` — programming, backend, cloud, DevOps and CS skills
- `timeline.json` — education and learning milestones
- `certificates.json` and `achievements.json` — selected certificates and achievements
- `site.ts` — website title, description and social links

## Deployment

The project is configured for a standard Next.js deployment (for example, Vercel). Contact and social links are sourced from the uploaded resume.
