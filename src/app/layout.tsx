import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { Navbar } from "@/components/layout/navbar";
import "@/styles/globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Atharva Kathe | Computer Science Student", template: `%s — Atharva Kathe` },
  description: "Computer Science & Engineering student focused on backend engineering, APIs, open source and cloud-native systems.",
  keywords: ["Atharva Kathe", "Computer Science", "Backend Engineering", "Node.js", "Java", "Open Source", "Cloud Computing"],
  authors: [{ name: "Atharva Kathe" }],
  openGraph: { title: "Atharva Kathe | Computer Science Student", description: "Portfolio of backend engineering projects, open-source contributions and technical skills.", type: "website" },
  twitter: { card: "summary_large_image", title: "Atharva Kathe | Computer Science Student", description: "Portfolio of backend engineering projects, open-source contributions and technical skills." },
};

export const viewport: Viewport = { themeColor: "#07131b", width: "device-width", initialScale: 1 };

interface RootLayoutProps { children: ReactNode; }

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-background font-body text-foreground antialiased">
        <div aria-hidden className="atmosphere-vignette" />
        <div aria-hidden className="atmosphere-light-streak" />
        <div aria-hidden className="atmosphere-particles">
          <div className="particle" /><div className="particle" /><div className="particle" /><div className="particle" /><div className="particle" />
        </div>
        <div aria-hidden className="atmosphere-grain" />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
