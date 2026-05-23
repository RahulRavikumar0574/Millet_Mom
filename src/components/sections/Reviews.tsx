"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { REVIEWS } from "@/lib/constants";
import { SectionReveal } from "@/components/ui/SectionReveal";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={i < rating ? "text-terracotta-300" : "text-matte-100/10"}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export function Reviews() {
  const [expanded, setExpanded] = useState<number | null>(null);
  const avgRating = (
    REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length
  ).toFixed(1);

  return (
    <section id="reviews" className="section-padding bg-cream-50 dark:bg-matte-900/30">
      <div className="max-w-[1600px] mx-auto">
        <SectionReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <p className="text-xs tracking-[0.4em] uppercase text-forest-500 dark:text-terracotta-200 mb-4">
                Customer Reviews
              </p>
              <h2 className="heading-section text-matte-100 dark:text-cream-100">
                Trusted by thousands.
              </h2>
            </div>
            <div className="flex items-center gap-6 p-6 rounded-2xl border border-matte-100/5">
              <div>
                <p className="font-serif text-5xl text-matte-100 dark:text-cream-100">
                  {avgRating}
                </p>
                <StarRating rating={5} />
                <p className="text-sm text-matte-50/50 mt-2">2,400+ reviews</p>
              </div>
              <div className="h-16 w-px bg-matte-100/10" />
              <div className="space-y-2 text-sm">
                {[5, 4, 3, 2, 1].map((stars) => (
                  <div key={stars} className="flex items-center gap-2">
                    <span className="w-8">{stars}★</span>
                    <div className="w-32 h-1.5 rounded-full bg-matte-100/5 overflow-hidden">
                      <div
                        className="h-full bg-forest-400 rounded-full"
                        style={{
                          width: `${stars === 5 ? 78 : stars === 4 ? 15 : 7}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionReveal>

        <div className="mt-12 space-y-4">
          {REVIEWS.map((review, i) => (
            <motion.article
              key={review.id}
              layout
              className="p-6 md:p-8 rounded-2xl border border-matte-100/5 bg-white/50 dark:bg-matte-50/20"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <StarRating rating={review.rating} />
                  <h3 className="font-medium text-lg mt-3 text-matte-100 dark:text-cream-100">
                    {review.title}
                  </h3>
                  <p className="text-sm text-matte-50/50 mt-1">
                    {review.author} · {review.date}
                  </p>
                </div>
                <button
                  onClick={() => setExpanded(expanded === review.id ? null : review.id)}
                  className="text-sm text-forest-500 dark:text-terracotta-200"
                >
                  {expanded === review.id ? "Show less" : "Read more"}
                </button>
              </div>
              <AnimatePresence>
                <motion.p
                  className="mt-4 text-matte-50/70 dark:text-cream-100/60 font-light leading-relaxed"
                  initial={false}
                  animate={{
                    height: expanded === review.id ? "auto" : "3rem",
                    opacity: expanded === review.id ? 1 : 0.8,
                  }}
                >
                  {review.body}
                </motion.p>
              </AnimatePresence>
              <div className="mt-4 flex items-center gap-4 text-sm text-matte-50/40">
                <button className="hover:text-forest-500 transition-colors">
                  Helpful ({review.helpful})
                </button>
                <span>·</span>
                <span>Verified Purchase</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
