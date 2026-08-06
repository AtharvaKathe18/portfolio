import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export interface SceneContainerProps extends HTMLAttributes<HTMLElement> {
  /** Section id used for anchor navigation. */
  sectionId?: string;
  /** Accessible label for the scene section. */
  label: string;
}

/**
 * SceneContainer — reusable layout wrapper for scenes (docs/07_COMPONENT_LIBRARY.md).
 *
 * Provides full-viewport association, centered content on an 8px grid,
 * and a semantic <section> with an accessible label.
 */
export function SceneContainer({
  sectionId,
  label,
  className,
  children,
  ...props
}: SceneContainerProps) {
  return (
    <section
      id={sectionId}
      aria-labelledby={`${sectionId}-heading`}
      aria-label={label}
      className={cn("flex min-h-dvh w-full flex-col", className)}
      {...props}
    >
      {children}
    </section>
  );
}