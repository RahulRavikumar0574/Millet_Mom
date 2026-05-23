"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { BRAND } from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { SectionReveal } from "@/components/ui/SectionReveal";

const angles = [
  { label: "Front", rotateY: 0 },
  { label: "Side", rotateY: 45 },
  { label: "Detail", rotateY: -30 },
];

export function ProductShowcase() {
  const { addToCart, setPurchaseMode } = useCart();
  const [activeAngle, setActiveAngle] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-20 + angles[activeAngle].rotateY, 20 + angles[activeAngle].rotateY]),
    { stiffness: 150, damping: 20 }
  );

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      id="product"
      className="section-padding relative overflow-hidden bg-gradient-to-b from-cream-100 to-sand-50 dark:from-matte-100 dark:to-matte-900"
    >
      <div className="max-w-[1600px] mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            mouseX.set(0);
            mouseY.set(0);
          }}
          className="relative flex justify-center perspective-[1200px]"
        >
          <motion.div
            className="relative w-[300px] md:w-[400px] aspect-[3/4] cursor-pointer"
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.4 }}
          >
            <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-matte-100 via-matte-50 to-forest-700 shadow-2xl">
              <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-tr from-white/10 to-transparent" />
              <div className="absolute inset-6 rounded-[2rem] border border-white/10 flex flex-col items-center justify-center text-center p-8">
                <motion.span
                  className="text-7xl mb-6"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 8, repeat: Infinity }}
                >
                  🌾
                </motion.span>
                <p className="font-serif text-3xl text-cream-100">{BRAND.name}</p>
                <p className="text-xs tracking-[0.4em] uppercase mt-3 text-sand-300">
                  {BRAND.productName}
                </p>
                <p className="mt-8 text-sm text-cream-100/50 font-light max-w-[200px]">
                  Matte finish · Nitrogen flushed · 500g
                </p>
              </div>
            </div>
            <motion.div
              className="absolute -inset-16 rounded-full opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(193,123,92,0.3) 0%, transparent 70%)",
              }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
          </motion.div>

          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-2">
            {angles.map((a, i) => (
              <button
                key={a.label}
                onClick={() => setActiveAngle(i)}
                className={`px-4 py-2 text-xs rounded-full transition-all ${
                  activeAngle === i
                    ? "bg-forest-500 text-cream-50"
                    : "bg-matte-100/10 text-matte-50/60"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <SectionReveal>
          <p className="text-xs tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-4">
            The Product
          </p>
          <h2 className="heading-section text-matte-100 dark:text-cream-100">
            One pouch.
            <br />
            <span className="italic">Infinite mornings.</span>
          </h2>
          <p className="body-large mt-6">
            Premium matte packaging designed to sit on your counter — not hide in
            your pantry. Every detail intentional.
          </p>

          <div className="mt-8 flex items-baseline gap-4">
            <span className="font-serif text-5xl text-matte-100 dark:text-cream-100">
              {BRAND.currency}
              {BRAND.price}
            </span>
            <span className="text-lg text-matte-50/40 line-through">
              {BRAND.currency}
              {BRAND.originalPrice}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button
              size="lg"
              onClick={() => {
                setPurchaseMode("one-time");
                addToCart();
              }}
            >
              Add to Cart — {BRAND.currency}
              {BRAND.price}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setPurchaseMode("subscription");
                addToCart();
              }}
            >
              Subscribe & Save 15%
            </Button>
          </div>

          <ul className="mt-10 space-y-3 text-sm text-matte-50/60 dark:text-cream-100/50">
            <li>✓ Free shipping above ₹799</li>
            <li>✓ 30-day satisfaction guarantee</li>
            <li>✓ FSSAI certified · Lab tested</li>
          </ul>
        </SectionReveal>
      </div>
    </section>
  );
}
