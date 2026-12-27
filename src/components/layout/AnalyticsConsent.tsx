"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  trackEvent,
} from "@/lib/analytics";
import { useSiteData } from "@/context/SiteDataContext";

export function AnalyticsConsent() {
  const { settings } = useSiteData();
  const pathname = usePathname();
  const [consent, setConsent] = useState<"granted" | "denied" | "unset">("granted");
  const [mounted, setMounted] = useState(false);

  const gaId = settings.gaMeasurementId?.trim();
  const pixelId = settings.metaPixelId?.trim();
  const hasTracking = Boolean(gaId || pixelId);

  useEffect(() => {
    setMounted(true);
    setConsent(getAnalyticsConsent());
  }, []);

  useEffect(() => {
    if (mounted && consent === "granted" && hasTracking && !pathname.startsWith("/admin")) {
      trackEvent("page_view", { page_path: pathname });
    }
  }, [pathname, mounted, consent, hasTracking]);

  const handleChoice = (choice: "granted" | "denied") => {
    setAnalyticsConsent(choice);
    setConsent(choice);
  };

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {mounted && consent === "granted" && gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${gaId}', { anonymize_ip: true });
            `}
          </Script>
        </>
      )}

      {mounted && consent === "granted" && pixelId && (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {mounted && hasTracking && consent === "unset" && (
        <div
          role="region"
          aria-label="Cookie and analytics preferences"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:right-auto md:max-w-md z-50 rounded-2xl border border-sand-300 bg-cream-50 p-4 shadow-lifted"
        >
          <p className="text-xs sm:text-sm text-matte-100 leading-relaxed">
            We use optional analytics cookies to understand site visits and improve your
            experience. Read our{" "}
            <Link href="/privacy-policy" className="underline text-forest-600">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice("granted")}
              className="rounded-full bg-forest-500 text-cream-50 px-4 py-1.5 text-xs font-medium hover:bg-forest-600 transition-colors"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleChoice("denied")}
              className="rounded-full border border-sand-300 text-matte-100 px-4 py-1.5 text-xs font-medium hover:bg-cream-200 transition-colors"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}
