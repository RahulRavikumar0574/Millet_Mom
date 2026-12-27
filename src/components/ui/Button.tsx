"use client";

import Link from "next/link";
import { clsx } from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { SpinnerIcon } from "@/components/ui/Icons";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "whatsapp"
  | "light"
  | "clay";
export type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-ivory-50 hover:bg-clay-500 border border-ink hover:border-clay-500",
  clay:
    "bg-clay-500 text-ivory-50 hover:bg-clay-600 border border-clay-500",
  secondary:
    "bg-moss-600 text-ivory-50 hover:bg-ink border border-moss-600 hover:border-ink",
  outline:
    "bg-transparent text-ink border border-ink/35 hover:border-ink hover:bg-ink hover:text-ivory-50",
  ghost:
    "bg-transparent text-ink hover:bg-ink/5 border border-transparent",
  whatsapp:
    "bg-[#1C6B3F] text-ivory-50 hover:bg-[#165532] border border-[#1C6B3F]",
  light:
    "bg-ivory-50 text-ink hover:bg-clay-500 hover:text-ivory-50 hover:border-clay-500 border border-ivory-50",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2.5 text-[11px] font-mono uppercase tracking-[0.16em] min-h-[40px]",
  md: "px-6 py-3 text-[11px] font-mono uppercase tracking-[0.18em] min-h-[44px]",
  lg: "px-8 py-4 text-[11px] font-mono uppercase tracking-[0.2em] min-h-[50px]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  href?: string;
  external?: boolean;
  className?: string;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  href,
  external = false,
  className,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = clsx(
    "inline-flex items-center justify-center gap-2.5 rounded-[2px] font-medium transition-all duration-300 ease-out whitespace-nowrap select-none disabled:opacity-55 disabled:cursor-not-allowed",
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...props}
    >
      {loading && <SpinnerIcon size={15} />}
      {children}
    </button>
  );
}
