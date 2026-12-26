"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

import { navigationItems } from "@/data/navigation";
import { siteConfig } from "@/data/site";
import { useDisclosure } from "@/hooks/use-disclosure";
import { cn } from "@/lib/utils";

function isActiveLink(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname.startsWith(href);
}

/**
 * Navbar — docs/07_COMPONENT_LIBRARY.md
 * Sticky, accessible, data-driven navigation with a disclosure menu on mobile.
 */
export function Navbar() {
  const pathname = usePathname();
  const navigation = useDisclosure();

  // The stadium and every professional portfolio page have their own navigation.
  if (["/", "/journey", "/final-xi", "/matchday", "/portfolio"].includes(pathname) || pathname.startsWith("/portfolio/")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="font-heading text-sm font-semibold uppercase tracking-[0.2em] text-foreground transition-colors duration-300 hover:text-gold"
        >
          {siteConfig.siteName}
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-1 md:flex">
          {navigationItems.map((item) => {
            const active = isActiveLink(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm text-foreground/70 transition-colors duration-300 hover:bg-white/5 hover:text-gold",
                    active && "bg-gold/10 text-gold"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={navigation.toggle}
          aria-expanded={navigation.isOpen}
          aria-controls="mobile-navigation"
          aria-label={navigation.isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors duration-300 hover:bg-white/5 hover:text-gold md:hidden"
        >
          {navigation.isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile navigation */}
      <AnimatePresence>
        {navigation.isOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden border-t border-white/5 bg-background/95 backdrop-blur-md md:hidden"
          >
            <ul className="space-y-1 px-4 py-4">
              {navigationItems.map((item) => {
                const active = isActiveLink(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={navigation.close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-4 py-3 text-sm text-foreground/70 transition-colors duration-300 hover:bg-white/5 hover:text-gold",
                        active && "bg-gold/10 text-gold"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
