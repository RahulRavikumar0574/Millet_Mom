"use client";

import { motion } from "framer-motion";
import { BRAND } from "@/lib/constants";

export function Footer() {
  return (
    <motion.footer
      className="bg-matte-900 text-cream-100 section-padding pt-32"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.2 }}
    >
      <div className="max-w-[1600px] mx-auto">
        <div className="grid md:grid-cols-4 gap-12 md:gap-8 mb-20">
          <div className="md:col-span-2">
            <h2 className="font-serif text-4xl md:text-5xl mb-6">{BRAND.name}</h2>
            <p className="text-cream-100/50 max-w-md font-light leading-relaxed">
              South Indian heritage meets modern wellness. One ritual. One product.
              Elevated mornings for the discerning few.
            </p>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-widest text-sand-300 mb-4">Explore</h3>
            <ul className="space-y-3 text-cream-100/60 text-sm">
              {["Story", "Ingredients", "Ritual", "Reviews", "FAQ"].map((item) => (
                <li key={item}>
                  <a href={`#${item.toLowerCase()}`} className="hover:text-terracotta-200 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-widest text-sand-300 mb-4">Connect</h3>
            <ul className="space-y-3 text-cream-100/60 text-sm">
              <li>
                <a
                  href={`https://wa.me/${BRAND.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-terracotta-200 transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              <li>{BRAND.email}</li>
              <li>Instagram · {BRAND.instagram}</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-cream-100/10 flex flex-col md:flex-row justify-between gap-4 text-xs text-cream-100/40">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p>Crafted with intention in India.</p>
        </div>
      </div>
    </motion.footer>
  );
}
