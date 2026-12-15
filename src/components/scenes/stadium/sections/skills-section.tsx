"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import skills from "@/data/skills.json";
import type { Skill } from "@/types";

const categoryLabels: Record<Skill["category"], string> = {
  frontend: "Languages & Programming",
  backend: "Backend & API Development",
  tools: "Cloud, DevOps & Systems",
  other: "Databases & Core Computer Science",
};

export function SkillsSection() {
  const categories = Object.keys(categoryLabels) as Skill["category"][];
  return (
    <section id="skills" aria-labelledby="skills-heading" className="scroll-mt-24 py-20">
      <SectionHeading eyebrow="Engineering Toolkit" title="Technical Skills" description="Languages, backend frameworks, infrastructure tools and computer science foundations." />
      <div className="grid gap-6 lg:grid-cols-2">
        {categories.map((category) => {
          const items = skills.filter((skill) => skill.category === category);
          if (!items.length) return null;
          return <motion.div key={category} variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} className="card-glass rounded-2xl p-7">
            <h3 className="mb-5 font-heading text-lg font-semibold text-gold">{categoryLabels[category]}</h3>
            <div className="flex flex-wrap gap-2">{items.map((skill) => <motion.span key={skill.id} variants={staggerItem} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-foreground/75 transition-colors hover:border-gold/40 hover:text-gold">{skill.name}</motion.span>)}</div>
          </motion.div>;
        })}
      </div>
    </section>
  );
}