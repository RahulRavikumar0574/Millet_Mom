"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useCart } from "@/context/CartContext";
import { BRAND } from "@/lib/constants";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/Button";

const navLinks = [
  { href: "#story", label: "Story" },
  { href: "#ingredients", label: "Ingredients" },
  { href: "#product", label: "Product" },
  { href: "#ritual", label: "Ritual" },
  { href: "#reviews", label: "Reviews" },
];

export function Header() {
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 120], [0, 0.95]);
  const { toggleCart, quantity } = useCart();

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 lg:px-20 py-5"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-0 backdrop-blur-xl border-b border-white/5"
        style={{ opacity: bgOpacity }}
      />

      <div className="relative flex items-center justify-between max-w-[1600px] mx-auto">
        <a href="#" className="font-serif text-xl md:text-2xl tracking-tight text-matte-100 dark:text-cream-100">
          {BRAND.name}
        </a>

        <nav className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm tracking-wide text-matte-50/70 dark:text-cream-100/60 hover:text-forest-500 dark:hover:text-terracotta-200 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-4">
          <ThemeToggle />
          <button
            onClick={toggleCart}
            className="relative w-10 h-10 rounded-full glass flex items-center justify-center text-sm"
            aria-label="Open cart"
          >
            🛒
            {quantity > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta-300 text-cream-50 text-[10px] rounded-full flex items-center justify-center">
                {quantity}
              </span>
            )}
          </button>
          <Button
            size="sm"
            variant="primary"
            className="hidden sm:inline-flex"
            onClick={() => document.getElementById("product")?.scrollIntoView({ behavior: "smooth" })}
          >
            Shop Now
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
