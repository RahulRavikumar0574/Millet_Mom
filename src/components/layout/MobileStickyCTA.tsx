"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { WhatsAppIcon, ShoppingBagIcon } from "@/components/ui/Icons";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";
import { formatInr } from "@/lib/format";

export function MobileStickyCTA() {
  const pathname = usePathname();
  const { settings, product } = useSiteData();

  if (
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order-confirmation") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0];
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Millet Mom! I would like to enquire about ${product.name}.`
  );
  const showPrice =
    product.isPriceVerified && defaultVariant?.priceInr !== null;

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-ivory-50/95 backdrop-blur-md border-t border-ink/15 px-4 py-2.5"
      style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center gap-2 w-full max-w-lg mx-auto min-w-0">
        <Link
          href="/product"
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 bg-ink text-ivory-50 px-3 py-3 font-mono text-[10px] uppercase tracking-[0.12em] min-h-[44px] truncate"
        >
          <ShoppingBagIcon size={14} className="shrink-0" />
          <span className="truncate">
            {showPrice
              ? `Shop · ${formatInr(defaultVariant.priceInr)}`
              : "Shop Product"}
          </span>
        </Link>
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click", { location: "mobile_sticky_cta" })}
            aria-label="Order or enquire on WhatsApp"
            className="inline-flex items-center justify-center gap-1.5 bg-[#1C6B3F] text-ivory-50 px-3.5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] min-h-[44px] shrink-0"
          >
            <WhatsAppIcon size={15} />
            <span>Chat</span>
          </a>
        ) : (
          <Link
            href="/contact"
            className="inline-flex items-center justify-center border border-ink/30 text-ink px-3.5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] min-h-[44px] shrink-0"
          >
            Enquire
          </Link>
        )}
      </div>
    </div>
  );
}
