"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { gsap, registerGSAP } from "@/lib/gsap";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

const particles = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 7) % 100}%`,
  top: `${(i * 23 + 11) % 100}%`,
  size: 2 + (i % 3),
  delay: (i % 5) * 0.4,
}));

export function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const productRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);

  useEffect(() => {
    registerGSAP();
    if (!productRef.current) return;

    gsap.to(productRef.current, {
      y: -20,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background layers */}
      <motion.div
        className="absolute inset-0 bg-earth-gradient dark:bg-dark-earth matte-texture"
        style={{ scale }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-cream-100 dark:to-matte-900" />

      {/* Parallax video-style background */}
      <motion.div className="absolute inset-0 opacity-30 dark:opacity-20" style={{ y }}>
        <Image
          src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1920&q=80"
          alt=""
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
      </motion.div>

      {/* Grain particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full bg-sand-300/40 dark:bg-sand-300/20"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 6 + p.delay,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <motion.div
        className="relative z-10 max-w-[1600px] mx-auto px-6 md:px-12 lg:px-20 pt-32 pb-20 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center"
        style={{ opacity }}
      >
        <div>
          <motion.p
            className="text-xs md:text-sm tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            Premium Wellness Ritual
          </motion.p>

          <motion.h1
            className="heading-display text-matte-100 dark:text-cream-50 text-balance"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          >
            Ancient Nutrition.
            <br />
            <span className="italic text-forest-500 dark:text-terracotta-200">
              Modern Performance.
            </span>
          </motion.h1>

          <motion.p
            className="body-large mt-8 max-w-lg"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 1 }}
          >
            {BRAND.productName} — a single, soulful health mix crafted from heritage
            millets and modern science. Not breakfast. A ritual.
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4 mt-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.8 }}
          >
            <Button
              size="lg"
              onClick={() => document.getElementById("product")?.scrollIntoView({ behavior: "smooth" })}
            >
              Shop Now
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => document.getElementById("ritual")?.scrollIntoView({ behavior: "smooth" })}
            >
              Start Your Ritual
            </Button>
          </motion.div>
        </div>

        <motion.div
          ref={productRef}
          className="relative flex justify-center lg:justify-end"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative w-[280px] md:w-[360px] lg:w-[420px] aspect-[3/4] product-float">
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-sand-200 via-cream-100 to-forest-100 shadow-2xl shadow-forest-500/20 dark:shadow-terracotta-300/10">
              <div className="absolute inset-4 rounded-[1.5rem] border border-white/30 flex flex-col items-center justify-center p-8 text-center">
                <span className="text-6xl mb-4">🌾</span>
                <p className="font-serif text-2xl text-matte-100">{BRAND.name}</p>
                <p className="text-xs tracking-[0.3em] uppercase mt-2 text-forest-500">
                  Daily Ritual Mix
                </p>
                <div className="mt-8 w-full h-px bg-matte-100/10" />
                <p className="mt-4 text-sm text-matte-50/60 font-light">
                  12 Natural Ingredients
                </p>
              </div>
            </div>
            <div className="absolute -inset-8 bg-terracotta-300/10 rounded-full blur-3xl -z-10" />
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-[10px] tracking-[0.3em] uppercase text-matte-50/40">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-matte-100/40 to-transparent" />
      </motion.div>
    </section>
  );
}
