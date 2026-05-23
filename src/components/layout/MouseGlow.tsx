"use client";

import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export function MouseGlow() {
  const [enabled, setEnabled] = useState(false);
  const spring = { stiffness: 150, damping: 20 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouch = "ontouchstart" in window;
    setEnabled(!prefersReduced && !isTouch);

    if (prefersReduced || isTouch) return;

    const handleMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      className="pointer-events-none fixed z-[90] w-[500px] h-[500px] rounded-full -translate-x-1/2 -translate-y-1/2"
      style={{
        x,
        y,
        background:
          "radial-gradient(circle, rgba(193,123,92,0.08) 0%, transparent 70%)",
      }}
      aria-hidden
    />
  );
}
