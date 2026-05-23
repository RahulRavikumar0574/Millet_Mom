"use client";

import { motion } from "framer-motion";
import { TESTIMONIALS } from "@/lib/constants";
import { SectionReveal } from "@/components/ui/SectionReveal";

function TestimonialCard({
  name,
  location,
  text,
  rating,
}: {
  name: string;
  location: string;
  text: string;
  rating: number;
}) {
  return (
    <div className="glass rounded-2xl p-6 w-[300px] shrink-0 mx-3">
      <div className="flex gap-1 mb-4">
        {Array.from({ length: rating }).map((_, i) => (
          <span key={i} className="text-terracotta-300 text-sm">
            ★
          </span>
        ))}
      </div>
      <p className="text-cream-100/80 text-sm font-light leading-relaxed">&ldquo;{text}&rdquo;</p>
      <div className="mt-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sand-300 to-forest-400 flex items-center justify-center text-sm">
          {name[0]}
        </div>
        <div>
          <p className="text-sm font-medium text-cream-100">{name}</p>
          <p className="text-xs text-cream-100/40">{location}</p>
        </div>
      </div>
    </div>
  );
}

type Testimonial = (typeof TESTIMONIALS)[number];

function MarqueeColumn({
  items,
  reverse = false,
}: {
  items: readonly Testimonial[];
  reverse?: boolean;
}) {
  const doubled = [...items, ...items];

  return (
    <div className="relative h-[600px] overflow-hidden">
      <div
        className={`flex flex-col gap-0 ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
        style={{ animationDuration: reverse ? "45s" : "40s" }}
      >
        {doubled.map((t, i) => (
          <TestimonialCard key={`${t.id}-${i}`} {...t} />
        ))}
      </div>
    </div>
  );
}

export function TestimonialReel() {
  const col1 = TESTIMONIALS.slice(0, 3);
  const col2 = TESTIMONIALS.slice(3, 6);

  return (
    <section className="section-padding bg-matte-900 overflow-hidden">
      <div className="max-w-[1600px] mx-auto mb-16">
        <SectionReveal>
          <p className="text-xs tracking-[0.4em] uppercase text-terracotta-200 mb-4 text-center">
            Real Rituals
          </p>
          <h2 className="heading-section text-cream-100 text-center">
            Loved across India.
          </h2>
        </SectionReveal>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-matte-900 to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-matte-900 to-transparent z-10" />

        <div className="flex gap-6 justify-center max-w-6xl mx-auto px-6">
          <MarqueeColumn items={col1} />
          <MarqueeColumn items={col2} reverse />
        </div>
      </div>

      {/* Horizontal marquee for mobile */}
      <div className="mt-12 md:hidden overflow-hidden">
        <motion.div
          className="flex gap-4"
          animate={{ x: [0, -1200] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
            <TestimonialCard key={`mob-${t.id}-${i}`} {...t} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
