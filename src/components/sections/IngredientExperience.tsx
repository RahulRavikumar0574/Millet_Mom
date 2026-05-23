"use client";

import { motion } from "framer-motion";
import { INGREDIENTS } from "@/lib/constants";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { useGSAPReveal } from "@/hooks/useGSAPReveal";

export function IngredientExperience() {
  const ref = useGSAPReveal<HTMLElement>({ stagger: 0.08, y: 40 });

  return (
    <section
      id="ingredients"
      ref={ref}
      className="section-padding relative overflow-hidden bg-cream-100 dark:bg-matte-100"
    >
      <div className="absolute inset-0 noise-overlay opacity-50" />
      <div className="max-w-[1600px] mx-auto relative">
        <SectionReveal>
          <p className="text-xs tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-4">
            Inside Every Scoop
          </p>
          <h2 className="heading-section text-matte-100 dark:text-cream-100">
            Twelve ingredients.
            <br />
            <span className="italic">Zero compromises.</span>
          </h2>
        </SectionReveal>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {INGREDIENTS.map((item, i) => (
            <motion.article
              key={item.id}
              data-reveal
              className="group relative p-8 rounded-2xl border border-matte-100/5 dark:border-cream-100/5 bg-white/50 dark:bg-matte-50/30 backdrop-blur-sm overflow-hidden"
              whileHover={{ y: -8 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-30 transition-opacity duration-700`}
              />
              <motion.span
                className="text-4xl block mb-6"
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: "easeInOut",
                }}
              >
                {item.icon}
              </motion.span>
              <h3 className="font-serif text-2xl text-matte-100 dark:text-cream-100 relative">
                {item.name}
              </h3>
              <p className="mt-3 text-sm text-matte-50/70 dark:text-cream-100/50 font-light leading-relaxed relative">
                {item.description}
              </p>
              <div className="mt-6 h-px w-0 group-hover:w-full bg-terracotta-300/50 transition-all duration-700" />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
