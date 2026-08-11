import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";

import { Navbar } from "@/components/layout/navbar";

import "@/styles/globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Atharva Kathe | Software Engineer",
    template: `%s — Atharva Kathe`,
  },
  description:
    "Backend Engineering student focused on Java, Node.js, REST APIs and software engineering, with experience building projects and contributing to open-source systems.",
  keywords: [
    "Atharva Kathe",
    "software engineer",
    "backend engineer",
    "portfolio",
    "node.js",
    "java",
    "open source",
    "rest apis",
  ],
  authors: [{ name: "Atharva Kathe" }],
  openGraph: {
    title: "Atharva Kathe | Software Engineer",
    description:
      "Backend Engineering student focused on Java, Node.js, REST APIs and software engineering, with experience building projects and contributing to open-source systems.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Atharva Kathe | Software Engineer",
    description:
      "Backend Engineering student focused on Java, Node.js, REST APIs and software engineering, with experience building projects and contributing to open-source systems.",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

interface RootLayoutProps {
  children: ReactNode;
}

/**
 * RootLayout — global atmosphere injection.
 * Adds vignette, light streak, particles, and grain.
 */
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-background font-body text-foreground antialiased">
        {/* Global atmosphere — Phase 1B */}
        <div aria-hidden className="atmosphere-vignette" />
        <div aria-hidden className="atmosphere-light-streak" />
        <div aria-hidden className="atmosphere-particles">
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
        </div>
        <div aria-hidden className="atmosphere-grain" />

        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}