# THE JOURNEY

An interactive, football-inspired software engineering portfolio. Built with Next.js 15, React, TypeScript, TailwindCSS, and Framer Motion.

## Tech Stack

- **Next.js 15** — App Router, Server Components, Metadata API
- **React 19** — Client components for interactive scenes
- **TypeScript** — Strict mode, no `any`
- **TailwindCSS 4** — Design tokens, glassmorphism, dark mode
- **Framer Motion** — Subtle fade/slide/scale animations (0.3–0.8s)
- **shadcn/ui** — Reusable component patterns
- **Lucide Icons** — Iconography

## Getting Started

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint
pnpm lint

# Typecheck
pnpm typecheck
```

## Project Structure

```
src/
├── app/              # App Router pages
│   ├── page.tsx      # Landing page
│   ├── journey/      # Main experience (scenes)
│   └── contact/      # Contact page
├── components/
│   ├── features/     # Feature-level components
│   ├── layout/       # Layout components (navbar, containers)
│   ├── scenes/       # Scene components (bus, tunnel, etc.)
│   └── ui/           # Reusable UI primitives
├── data/             # JSON data files
├── hooks/            # Custom hooks
├── lib/              # Utilities
├── styles/           # Global styles
└── types/            # TypeScript types
```

## Data

All content is stored in JSON files under `src/data/`:

- `projects.json` — Project portfolio
- `certificates.json` — Certifications
- `timeline.json` — Career timeline
- `skills.json` — Technical skills
- `experience.json` — Work experience
- `achievements.json` — Achievements
- `hackathons.json` — Hackathon results
- `about.json` — Personal information

## Deployment

Deploy to Vercel:

1. Push this repository to GitHub
2. Import the repository in Vercel
3. Vercel auto-detects Next.js and deploys

## Customization

1. Update `src/data/about.json` with your personal information
2. Update `src/data/site.ts` with your social links
3. Replace data in JSON files with your own content
4. Update `src/app/icon.svg` with your own favicon

## TODO (Future Versions)

- **V2**: Security headers, caching strategies, CDN configuration
- **V3**: Internationalization (i18n), recruiter dashboard
- **Future AI**: AI-powered chat assistant
- **Future 3D**: Three.js stadium experience
- **Future Analytics**: Visitor analytics dashboard

## License

MIT