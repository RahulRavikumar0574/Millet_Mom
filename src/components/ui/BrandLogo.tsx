import Link from "next/link";
import { clsx } from "clsx";

interface BrandLogoProps {
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({ tone = "dark", size = "md", className }: BrandLogoProps) {
  const textColor = tone === "light" ? "text-ivory-50" : "text-ink";
  const subColor = tone === "light" ? "text-ivory-200/70" : "text-ink-muted";

  return (
    <Link
      href="/"
      className={clsx(
        "inline-flex items-baseline gap-2 group shrink-0 focus-visible:outline-clay-500",
        className
      )}
      aria-label="Millet Mom — Go to homepage"
    >
      <span
        className={clsx(
          "font-serif tracking-[-0.03em] leading-none transition-opacity duration-200 group-hover:opacity-80",
          textColor,
          size === "sm"
            ? "text-[1.3rem] font-medium"
            : size === "lg"
              ? "text-4xl sm:text-5xl font-normal"
              : "text-[1.45rem] sm:text-[1.85rem] font-medium"
        )}
      >
        Millet <span className="italic font-normal">Mom</span>
      </span>
      {size !== "sm" && (
        <span
          className={clsx(
            "hidden sm:inline-block font-mono text-[9px] uppercase tracking-[0.22em] border-l pl-2 leading-none",
            tone === "light" ? "border-ivory-100/25" : "border-ink/20",
            subColor
          )}
        >
          No. 01
        </span>
      )}
    </Link>
  );
}
