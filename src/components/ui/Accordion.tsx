"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PlusIcon, MinusIcon } from "@/components/ui/Icons";
import type { FaqItem } from "@/lib/types";
import { EDITORIAL_EASE } from "@/components/motion/EditorialMotion";

export function Accordion({
  items,
  defaultOpenIndex = 0,
}: {
  items: Pick<FaqItem, "id" | "question" | "answer" | "category">[];
  defaultOpenIndex?: number | null;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  return (
    <div className="border-t border-ink/15 divide-y divide-ink/15">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        const panelId = `faq-panel-${item.id}`;
        return (
          <div key={item.id} className="overflow-hidden">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="w-full flex items-start justify-between gap-6 py-5 sm:py-6 text-left group"
              >
                <div className="flex items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-clay-500 shrink-0 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-serif text-xl sm:text-2xl text-ink group-hover:text-clay-600 transition-colors leading-snug">
                    {item.question}
                  </span>
                </div>
                <span className="shrink-0 mt-1 text-ink/70 group-hover:text-clay-500 transition-colors">
                  {isOpen ? <MinusIcon size={18} /> : <PlusIcon size={18} />}
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <p className="pl-8 sm:pl-11 pr-6 pb-6 text-sm sm:text-[15px] text-ink-soft/80 leading-[1.7] max-w-2xl">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
