"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGSAP } from "@/lib/gsap";

interface UseGSAPRevealOptions {
  y?: number;
  opacity?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
  start?: string;
}

export function useGSAPReveal<T extends HTMLElement>(
  options: UseGSAPRevealOptions = {}
) {
  const ref = useRef<T>(null);
  const {
    y = 60,
    opacity = 0,
    duration = 1.2,
    delay = 0,
    stagger = 0.1,
    start = "top 85%",
  } = options;

  useEffect(() => {
    registerGSAP();
    const el = ref.current;
    if (!el) return;

    const targets = el.querySelectorAll("[data-reveal]");
    const items = targets.length > 0 ? targets : [el];

    const ctx = gsap.context(() => {
      gsap.from(items, {
        y,
        opacity,
        duration,
        delay,
        stagger,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: "play none none reverse",
        },
      });
    }, el);

    return () => ctx.revert();
  }, [y, opacity, duration, delay, stagger, start]);

  return ref;
}
