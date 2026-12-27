"use client";

import { clsx } from "clsx";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={clsx("animate-pulse bg-ivory-200", className)}
      aria-hidden="true"
    />
  );
}

export function StatusNotice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "warning" | "success" | "error";
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    info: "bg-moss-50 border-moss-600/25 text-moss-700",
    warning: "bg-clay-50 border-clay-500/35 text-clay-700",
    success: "bg-moss-50 border-moss-600/40 text-moss-700",
    error: "bg-red-50/90 border-red-700/35 text-red-900",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={clsx(
        "border-l-2 px-4 py-3.5 text-sm leading-relaxed",
        styles[tone],
        className
      )}
    >
      {title && (
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] font-medium mb-1">
          {title}
        </p>
      )}
      <div>{children}</div>
    </div>
  );
}
