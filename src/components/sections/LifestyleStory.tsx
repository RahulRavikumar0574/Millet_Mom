"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { LIFESTYLE_IMAGES } from "@/lib/constants";
import { useGSAPReveal } from "@/hooks/useGSAPReveal";
import { SectionReveal } from "@/components/ui/SectionReveal";

export function LifestyleStory() {
  const ref = useGSAPReveal<HTMLElement>({ stagger: 0.15 });

  return (
    <section id="story" ref={ref} className="section-padding bg-cream-50 dark:bg-matte-900/50">
      <div className="max-w-[1600px] mx-auto">
        <SectionReveal>
          <p className="text-xs tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-4">
            The Modern Indian
          </p>
          <h2 className="heading-section text-matte-100 dark:text-cream-100 max-w-3xl">
            Wellness isn&apos;t a trend here.
            <span className="italic text-forest-500 dark:text-terracotta-200"> It&apos;s how we live.</span>
          </h2>
        </SectionReveal>

        <div className="mt-20 grid md:grid-cols-3 gap-6 md:gap-8">
          {LIFESTYLE_IMAGES.map((img, i) => (
            <motion.div
              key={img.caption}
              data-reveal
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-matte-900/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <span className="text-xs tracking-[0.3em] uppercase text-sand-200">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-serif text-3xl text-cream-100 mt-2">{img.caption}</h3>
                <p className="text-cream-100/60 text-sm mt-2 font-light opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  {img.alt}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <SectionReveal delay={0.2} className="mt-24 max-w-2xl mx-auto text-center">
          <p className="body-large">
            From Bangalore boardrooms to Chennai kitchens — one scoop connects
            generations of nourishment with the pace of modern life.
          </p>
        </SectionReveal>
      </div>
    </section>
  );
}
