"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { clsx } from "clsx";
import { type ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children: ReactNode;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-forest-500 text-cream-50 hover:bg-forest-400 dark:bg-terracotta-300 dark:hover:bg-terracotta-200",
  secondary:
    "bg-transparent border border-matte-100/30 text-matte-100 dark:border-cream-100/30 dark:text-cream-100 hover:bg-matte-100/5 dark:hover:bg-cream-100/5",
  ghost:
    "bg-transparent text-matte-100 dark:text-cream-100 hover:bg-matte-100/5 dark:hover:bg-cream-100/5",
  outline:
    "bg-transparent border-2 border-forest-500 text-forest-500 dark:border-terracotta-300 dark:text-terracotta-200",
};

const sizes = {
  sm: "px-5 py-2.5 text-sm",
  md: "px-8 py-3.5 text-sm tracking-wide",
  lg: "px-10 py-4 text-base tracking-widest uppercase",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={clsx(
        "inline-flex items-center justify-center font-sans font-medium rounded-full transition-colors duration-300",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}
