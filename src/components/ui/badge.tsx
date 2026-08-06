import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "gold";
}

/**
 * Badge — small pill label for tags, categories, and status indicators.
 */
export function Badge({ variant = "default", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
        variant === "default" && "bg-white/5 text-foreground/80",
        variant === "outline" && "border border-gold/30 text-gold",
        variant === "gold" && "bg-gold/15 text-gold",
        className
      )}
      {...props}
    />
  );
}