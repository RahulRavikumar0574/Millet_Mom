"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { MobileStickyCTA } from "@/components/layout/MobileStickyCTA";
import { AnalyticsConsent } from "@/components/layout/AnalyticsConsent";
import { EditorialScroll } from "@/components/motion/EditorialMotion";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <EditorialScroll>
      <div className="min-h-screen flex flex-col bg-ivory-100 text-ink overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-ink focus:text-ivory-50 focus:px-4 focus:py-2 focus:font-mono focus:text-xs"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1 pb-16 md:pb-0">
          {children}
        </main>
        <SiteFooter />
        <CartDrawer />
        <WhatsAppFloat />
        <MobileStickyCTA />
        <AnalyticsConsent />
      </div>
    </EditorialScroll>
  );
}
