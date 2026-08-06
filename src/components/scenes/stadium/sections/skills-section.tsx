"use client";

import { motion } from "framer-motion";

import { SectionHeading } from "@/components/ui/section-heading";
import { staggerContainer, staggerItem } from "@/lib/motion";
import skills from "@/data/skills.json";
import type { Skill } from "@/types";

const categoryLabels: Record<Skill["category"], string> = {
  frontend: "Frontend",
  backend: "Backend",
  tools: "Tools & DevOps",
  other: "Core Engineering",
};

/**
 * SkillsSection — "Skills" dashboard section with animated progress bars.
 */
export function SkillsSection() {
  const categories = Object.keys(categoryLabels) as Skill["category"][];

  return (
    <section id="skills" aria-labelledby="skills-heading" className="scroll-mt-24 py-20">
      <SectionHeading
        eyebrow="The Squad"
        title="Skills"
        description="The tools and technologies I bring to the pitch."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {categories.map((category) => {
          const categorySkills = skills.filter((skill) => skill.category === category);
          if (categorySkills.length === 0) return null;

          return (
            <motion.div
              key={category}
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="card-glass rounded-2xl p-8"
            >
              <h3 className="mb-6 font-heading text-lg font-semibold text-gold">
                {categoryLabels[category]}
              </h3>

              <div className="space-y-5">
                {categorySkills.map((skill) => (
                  <motion.div key={skill.id} variants={staggerItem}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{skill.name}</span>
                      <span className="text-foreground/50">{skill.level}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full bg-gold"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}