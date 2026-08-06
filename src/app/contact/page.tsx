import type { Metadata } from "next";

import { ContactSection } from "@/components/scenes/stadium/sections/contact-section";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch for opportunities, collaborations, and conversations.",
};

/**
 * /contact — Contact page (docs/10_ROUTING.md)
 */
export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <ContactSection />
    </div>
  );
}