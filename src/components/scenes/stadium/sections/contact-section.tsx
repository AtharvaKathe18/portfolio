"use client";

import { motion } from "framer-motion";
import { Mail, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIcon } from "@/lib/icons";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { siteConfig } from "@/data/site";
import about from "@/data/about.json";

/**
 * ContactSection — "Contact" dashboard section.
 */
export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24 py-20">
      <SectionHeading
        eyebrow="Transfer Window"
        title="Get In Touch"
        description="Open to new opportunities, collaborations, and conversations."
        align="center"
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="mx-auto max-w-2xl text-center"
      >
        <motion.div variants={staggerItem}>
          <Button asChild size="lg">
            <a href={`mailto:${about.email}`}>
              <Mail className="h-4 w-4" aria-hidden />
              {about.email}
            </a>
          </Button>
        </motion.div>

        {about.phone && (
          <motion.p
            variants={staggerItem}
            className="mt-4 inline-flex items-center gap-2 text-sm text-foreground/60"
          >
            <Phone className="h-4 w-4 text-gold" aria-hidden />
            {about.phone}
          </motion.p>
        )}

        {siteConfig.socials.length > 0 && (
          <motion.ul
            variants={staggerItem}
            className="mt-8 flex items-center justify-center gap-4"
            aria-label="Social links"
          >
            {siteConfig.socials.map((social) => {
              const Icon = getIcon(social.icon);
              return (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-glass inline-flex h-12 w-12 items-center justify-center rounded-full text-foreground/70 transition-all duration-300 hover:border-gold/40 hover:text-gold"
                    aria-label={social.label}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </a>
                </li>
              );
            })}
          </motion.ul>
        )}

        <motion.p
          variants={staggerItem}
          className="mt-8 text-sm text-foreground/50"
        >
          Based in {about.location} · Available for remote work worldwide
        </motion.p>
      </motion.div>
    </section>
  );
}