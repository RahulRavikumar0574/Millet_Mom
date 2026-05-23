"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FAQ_ITEMS } from "@/lib/constants";
import { SectionReveal } from "@/components/ui/SectionReveal";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="section-padding bg-cream-100 dark:bg-matte-100">
      <div className="max-w-3xl mx-auto">
        <SectionReveal className="text-center mb-16">
          <p className="text-xs tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-4">
            FAQ
          </p>
          <h2 className="heading-section text-matte-100 dark:text-cream-100">
            Questions answered.
          </h2>
        </SectionReveal>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <div
              key={item.q}
              className="rounded-2xl border border-matte-100/5 dark:border-cream-100/5 overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-matte-100/[0.02] transition-colors"
              >
                <span className="font-medium text-matte-100 dark:text-cream-100 pr-4">
                  {item.q}
                </span>
                <motion.span
                  animate={{ rotate: open === i ? 45 : 0 }}
                  className="text-2xl text-forest-500 dark:text-terracotta-200 shrink-0"
                >
                  +
                </motion.span>
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="px-6 pb-6 text-matte-50/70 dark:text-cream-100/50 font-light leading-relaxed">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
