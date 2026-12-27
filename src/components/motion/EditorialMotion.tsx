"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import Lenis from "lenis";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

/** Smooth Lenis scroll wrapper honoring prefers-reduced-motion */
export function EditorialScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.4,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}

/** Ultra-thin reading progress rule across the top edge */
export function ScrollProgressRule() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-clay-500 origin-left z-[70] pointer-events-none"
    />
  );
}

/** Masked typographic line reveal sliding up from a crisp baseline */
export function MaskLineReveal({
  children,
  delay = 0,
  className = "",
  immediate = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={immediate ? { y: "0%", opacity: 1 } : { y: "32px", opacity: 0.01 }}
        {...(immediate
          ? { animate: { y: "0%", opacity: 1 } }
          : {
              whileInView: { y: "0%", opacity: 1 },
              viewport: { once: true, amount: "some" },
            })}
        transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Smooth opacity + upward settle for editorial prose blocks */
export function ProseReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 1, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Curtain-like photographic reveal with subtle scale-settle */
export function PlateReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.8, delay, ease: EDITORIAL_EASE }}
    >
      <motion.div
        className="relative w-full h-full"
        initial={{ scale: 1.04 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 1.05, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Scroll-linked GPU parallax frame for full-bleed & editorial photography */
export function ParallaxFrame({
  children,
  offset = 36,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y }}
        className="absolute inset-[-10%] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Animated 1px editorial rule drawing horizontally */
export function HairlineRule({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 1 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
      className={`h-px origin-left w-full ${
        tone === "light" ? "bg-ivory-100/20" : "bg-ink/15"
      } ${className}`}
    />
  );
}

/** Slow calm editorial marquee divider band */
export function EditorialMarquee({
  items,
  tone = "dark",
}: {
  items: string[];
  tone?: "dark" | "clay" | "ivory";
}) {
  const bg =
    tone === "clay"
      ? "bg-clay-500 text-ivory-50"
      : tone === "ivory"
        ? "bg-ivory-200 text-ink border-y border-ink/15"
        : "bg-ink text-ivory-100";

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className={`marquee-track overflow-hidden py-4 select-none ${bg}`}>
      <div className="flex w-max animate-marquee-x items-center gap-10 pr-10">
        {repeated.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-10">
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] whitespace-nowrap">
              {item}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-40 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
