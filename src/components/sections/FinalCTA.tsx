"use client";

import { motion } from "framer-motion";
import { BRAND } from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { SectionReveal } from "@/components/ui/SectionReveal";

export function FinalCTA() {
  const { addToCart } = useCart();

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-forest-600 via-matte-900 to-matte-900" />
      <div className="absolute inset-0 noise-overlay opacity-30" />

      <div className="relative z-10 section-padding w-full max-w-[1600px] mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <SectionReveal>
          <h2 className="heading-display text-cream-100 text-balance">
            What you drink every morning
            <span className="italic text-terracotta-200"> shapes your entire day.</span>
          </h2>
          <p className="body-large text-cream-100/60 mt-8 max-w-lg">
            Join thousands who&apos;ve replaced chaos with calm. One ritual. One product.
            Transform your mornings today.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button size="lg" onClick={addToCart}>
              One-Click Checkout — {BRAND.currency}
              {BRAND.price}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="border-cream-100/30 text-cream-100"
              onClick={() =>
                window.open(`https://wa.me/${BRAND.whatsapp}`, "_blank")
              }
            >
              Chat on WhatsApp
            </Button>
          </div>
        </SectionReveal>

        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative w-[280px] md:w-[340px] aspect-[3/4]">
            <motion.div
              className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-sand-200 to-forest-300 shadow-2xl"
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="absolute inset-4 rounded-[1.5rem] border border-white/20 flex flex-col items-center justify-center">
                <span className="text-6xl">🌾</span>
                <p className="font-serif text-2xl text-matte-100 mt-4">{BRAND.name}</p>
              </div>
            </motion.div>
            <div className="absolute -inset-12 bg-terracotta-300/20 rounded-full blur-3xl -z-10" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
