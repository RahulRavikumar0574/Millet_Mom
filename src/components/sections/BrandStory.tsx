"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { registerGSAP, gsap } from "@/lib/gsap";
import { BRAND } from "@/lib/constants";

const panels = [
  {
    title: "Rooted in South India",
    body: "Generations of mothers grinding millets at dawn — wisdom passed through hands, not labels.",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1200&q=80",
  },
  {
    title: "Built for Modern Life",
    body: "We distilled centuries of nourishment into one scoop — for professionals who refuse to compromise.",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&q=80",
  },
  {
    title: "One Product. Pure Intention.",
    body: "No line extensions. No gimmicks. Just the finest daily ritual mix you'll ever taste.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&q=80",
  },
];

export function BrandStory() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const panels = sectionRef.current.querySelectorAll(".story-panel");

    panels.forEach((panel, i) => {
      gsap.from(panel.querySelector(".story-text"), {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: panel,
          start: "top 75%",
        },
      });

      gsap.from(panel.querySelector(".story-image"), {
        scale: 1.15,
        duration: 1.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: panel,
          start: "top 80%",
          end: "bottom 20%",
          scrub: 1,
        },
      });

      if (i < panels.length - 1) {
        gsap.to(panel, {
          opacity: 0.3,
          scrollTrigger: {
            trigger: panels[i + 1],
            start: "top 60%",
            end: "top 20%",
            scrub: 1,
          },
        });
      }
    });
  }, []);

  return (
    <section ref={sectionRef} className="relative">
      {panels.map((panel, i) => (
        <div
          key={panel.title}
          className="story-panel min-h-screen flex items-center sticky top-0"
        >
          <div className="absolute inset-0">
            <div className="story-image absolute inset-0">
              <Image
                src={panel.image}
                alt=""
                fill
                className="object-cover"
                sizes="100vw"
              />
            </div>
            <div className="absolute inset-0 bg-matte-900/70" />
          </div>

          <div className="story-text relative z-10 section-padding w-full max-w-[1600px] mx-auto">
            <span className="text-xs tracking-[0.4em] uppercase text-terracotta-200">
              {String(i + 1).padStart(2, "0")} — Our Story
            </span>
            <h2 className="heading-section text-cream-100 mt-6 max-w-3xl">
              {panel.title}
            </h2>
            <p className="body-large text-cream-100/70 mt-8 max-w-xl">{panel.body}</p>
            {i === panels.length - 1 && (
              <p className="font-serif text-2xl md:text-3xl text-sand-200 mt-12 italic">
                — {BRAND.name}
              </p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
