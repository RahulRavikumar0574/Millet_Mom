"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PublicSiteData } from "@/lib/types";

const SiteDataContext = createContext<PublicSiteData | null>(null);

export function SiteDataProvider({
  initialData,
  children,
}: {
  initialData: PublicSiteData;
  children: ReactNode;
}) {
  return (
    <SiteDataContext.Provider value={initialData}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): PublicSiteData {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error("useSiteData must be used within SiteDataProvider");
  }
  return ctx;
}
