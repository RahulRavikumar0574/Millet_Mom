"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { RITUAL_STEPS } from "@/lib/constants";
import { registerGSAP, gsap } from "@/lib/gsap";
import { SectionReveal } from "@/components/ui/SectionReveal";

export function DailyRitual() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!timelineRef.current || !lineRef.current) return;

    gsap.from(".ritual-step", {
      opacity: 0,
      x: -40,
      duration: 1,
      stagger: 0.3,
      ease: "power3.out",
      scrollTrigger: {
        trigger: timelineRef.current,
        start: "top 70%",
      },
    });

    gsap.to(lineRef.current, {
      scaleY: 1,
      duration: 1.5,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: timelineRef.current,
        start: "top 70%",
      },
    });
  }, []);

  return (
    <section id="ritual" className="section-padding bg-matte-900 text-cream-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-forest-700/30 to-transparent" />
      <div className="max-w-[1600px] mx-auto relative">
        <SectionReveal>
          <p className="text-xs tracking-[0.4em] uppercase text-terracotta-200 mb-4">
            Your Morning
          </p>
          <h2 className="heading-section max-w-2xl">
            Three steps.
            <span className="italic text-sand-300"> One transformation.</span>
          </h2>
        </SectionReveal>

        <div ref={timelineRef} className="mt-20 relative max-w-3xl mx-auto">
          <div
            ref={lineRef}
            className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-terracotta-300 via-sand-300 to-forest-400 origin-top scale-y-0 md:-translate-x-1/2"
          />

          <div className="space-y-24 md:space-y-32">
            {RITUAL_STEPS.map((step, i) => (
              <motion.div
                key={step.step}
                className={`ritual-step relative flex flex-col md:flex-row items-start gap-8 ${
                  i % 2 === 1 ? "md:flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex-1 ${i % 2 === 1 ? "md:text-right" : ""} ${
                    i % 2 === 0 ? "md:pr-16" : "md:pl-16"
                  }`}
                >
                  <span className="text-6xl font-serif text-terracotta-300/30">
                    0{step.step}
                  </span>
                  <h3 className="font-serif text-4xl md:text-5xl mt-2">{step.title}</h3>
                  <p className="mt-4 text-cream-100/60 font-light text-lg max-w-sm">
                    {step.description}
                  </p>
                </div>

                <motion.div
                  className="absolute left-4 md:left-1/2 md:-translate-x-1/2 w-16 h-16 rounded-full glass flex items-center justify-center text-3xl z-10"
                  whileInView={{ scale: [0.8, 1.1, 1] }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  {step.icon}
                </motion.div>

                <div className="flex-1 hidden md:block" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
