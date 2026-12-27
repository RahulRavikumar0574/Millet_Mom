"use client";

import { WhatsAppIcon } from "@/components/ui/Icons";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

export function WhatsAppFloat() {
  const { settings } = useSiteData();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Millet Mom! I'd like to enquire about your health mix powder."
  );

  if (!waUrl) return null;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("whatsapp_click", { location: "floating_button" })}
      aria-label="Chat with Millet Mom on WhatsApp"
      className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-2.5 bg-ink text-ivory-50 border border-ivory-100/20 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] shadow-lifted hover:bg-[#1C6B3F] hover:border-[#1C6B3F] transition-colors"
    >
      <WhatsAppIcon size={16} />
      <span>WhatsApp</span>
    </a>
  );
}
