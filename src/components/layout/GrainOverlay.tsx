"use client";

export function GrainOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[100] opacity-[0.035] mix-blend-overlay"
      aria-hidden
    >
      <div className="absolute inset-[-200%] w-[400%] h-[400%] animate-grain noise-overlay" />
    </div>
  );
}
