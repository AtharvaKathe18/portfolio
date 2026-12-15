"use client";

import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { siteConfig } from "@/data/site";
import about from "@/data/about.json";

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24 py-20">
      <SectionHeading eyebrow="Let's Connect" title="Get In Touch" description="Open to conversations about backend engineering, open source and software opportunities." align="center" />
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} className="card-glass mx-auto max-w-2xl rounded-2xl p-8 text-center">
        <h3 className="font-heading text-xl font-semibold text-foreground">Interested in collaborating?</h3>
        <p className="mt-3 text-sm leading-relaxed text-foreground/65">Based in {about.location}. Connect to discuss software engineering, backend systems and open-source collaboration.</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {about.email ? <motion.a variants={staggerItem} href={`mailto:${about.email}`} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-black"><Mail className="h-4 w-4" />Email me</motion.a> : null}
          {siteConfig.socials.map((social) => <motion.a variants={staggerItem} key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/15 px-5 py-3 text-sm text-foreground/75 transition hover:border-gold/50 hover:text-gold">{social.label}</motion.a>)}
        </div>
      </motion.div>
    </section>
  );
}