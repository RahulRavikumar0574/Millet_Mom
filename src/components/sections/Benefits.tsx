"use client";

import { BENEFITS } from "@/lib/constants";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { useGSAPReveal } from "@/hooks/useGSAPReveal";

export function Benefits() {
  const ref = useGSAPReveal<HTMLElement>({ stagger: 0.12 });

  return (
    <section ref={ref} className="section-padding bg-cream-100 dark:bg-matte-100">
      <div className="max-w-[1600px] mx-auto">
        <SectionReveal className="text-center max-w-3xl mx-auto">
          <p className="text-xs tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-4">
            Nutrition, Elevated
          </p>
          <h2 className="heading-section text-matte-100 dark:text-cream-100">
            Numbers that matter.
          </h2>
        </SectionReveal>

        <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.label}
              data-reveal
              className="text-center p-8 rounded-2xl border border-matte-100/5 dark:border-cream-100/5 hover:border-forest-500/20 transition-colors duration-500"
            >
              <p className="font-serif text-5xl md:text-6xl text-forest-500 dark:text-terracotta-200">
                <AnimatedCounter
                  value={benefit.value}
                  suffix={benefit.suffix}
                  duration={2.5}
                />
              </p>
              <h3 className="mt-4 text-lg font-medium text-matte-100 dark:text-cream-100">
                {benefit.label}
              </h3>
              <p className="mt-2 text-sm text-matte-50/50 dark:text-cream-100/40">
                {benefit.sublabel}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
