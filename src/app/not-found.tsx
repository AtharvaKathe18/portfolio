import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * Not Found — docs/10_ROUTING.md (`/not-found`)
 * Themed error page for unmatched routes such as future scene placeholders.
 */
export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8"
    >
      <p className="card-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em] text-gold">
        Injury Time
      </p>
      <h1
        id="not-found-heading"
        className="mt-6 font-heading text-6xl font-bold uppercase tracking-tight text-foreground sm:text-7xl lg:text-8xl"
      >
        404
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-foreground/70 sm:text-base">
        The ball went out of play. This page is offside — but the journey
        continues.
      </p>
      <Button asChild size="lg" className="mt-10">
        <Link href="/">Return to Home</Link>
      </Button>
    </section>
  );
}