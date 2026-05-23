"use client";

import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { COMPARISON } from "@/lib/constants";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { registerGSAP, gsap } from "@/lib/gsap";

function ComparisonBar({
  label,
  value,
  variant,
  delay,
}: {
  label: string;
  value: number;
  variant: "bad" | "good";
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <div ref={ref} className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-matte-50/70 dark:text-cream-100/60">{label}</span>
        <span className="tabular-nums font-medium">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-matte-100/5 dark:bg-cream-100/5 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            variant === "bad"
              ? "bg-gradient-to-r from-matte-50/30 to-terracotta-300/40"
              : "bg-gradient-to-r from-forest-400 to-forest-300"
          }`}
          initial={{ width: 0 }}
          animate={isInView ? { width: `${value}%` } : { width: 0 }}
          transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

export function WhyBreakfastFails() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    gsap.from(".comparison-card", {
      y: 80,
      opacity: 0,
      duration: 1.2,
      stagger: 0.2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 75%",
      },
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      className="section-padding bg-sand-50/50 dark:bg-matte-900"
    >
      <div className="max-w-[1600px] mx-auto">
        <SectionReveal>
          <p className="text-xs tracking-[0.4em] uppercase text-terracotta-300 mb-4">
            The Truth
          </p>
          <h2 className="heading-section text-matte-100 dark:text-cream-100 max-w-4xl">
            Why modern breakfasts
            <span className="italic"> fail you.</span>
          </h2>
          <p className="body-large mt-6 max-w-2xl">
            Processed cereals promise energy but deliver spikes, crashes, and empty
            calories. Your ritual deserves better.
          </p>
        </SectionReveal>

        <div className="mt-16 grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="comparison-card glass-dark rounded-3xl p-8 md:p-10">
            <div className="flex items-center gap-3 mb-8">
              <span className="w-3 h-3 rounded-full bg-terracotta-300/60" />
              <h3 className="font-serif text-2xl text-cream-100/80">
                Processed Breakfast
              </h3>
            </div>
            <div className="space-y-6">
              {COMPARISON.processed.map((item, i) => (
                <ComparisonBar
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  variant="bad"
                  delay={i * 0.1}
                />
              ))}
            </div>
          </div>

          <div className="comparison-card rounded-3xl p-8 md:p-10 bg-forest-500/10 dark:bg-forest-500/20 border border-forest-500/20">
            <div className="flex items-center gap-3 mb-8">
              <span className="w-3 h-3 rounded-full bg-forest-400" />
              <h3 className="font-serif text-2xl text-matte-100 dark:text-cream-100">
                Daily Ritual Mix
              </h3>
            </div>
            <div className="space-y-6">
              {COMPARISON.ritual.map((item, i) => (
                <ComparisonBar
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  variant="good"
                  delay={i * 0.1 + 0.2}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
