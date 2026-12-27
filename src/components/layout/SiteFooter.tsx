"use client";

import Link from "next/link";
import {
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

export function SiteFooter() {
  const { settings } = useSiteData();
  const year = new Date().getFullYear();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Millet Mom! I'd love to know more about your health mix powder."
  );

  return (
    <footer className="bg-ink text-ivory-100 mt-auto border-t border-ivory-100/10 overflow-hidden">
      <div className="container-brand pt-20 pb-12 sm:pt-24 sm:pb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-ivory-100/12">
          <div className="lg:col-span-4 space-y-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-clay-300">
              South India · Single Product Focus
            </p>
            <p className="text-sm text-ivory-100/72 leading-[1.7] max-w-sm">
              {settings.brandPositioning} Wholesome traditional millet nutrition,
              carefully shaped for modern everyday kitchens.
            </p>
            {settings.responseTimePromise && (
              <p className="font-mono text-[10px] leading-relaxed uppercase tracking-[0.14em] text-ivory-200/55 border-l border-clay-500 pl-3">
                {settings.responseTimePromise}
              </p>
            )}
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory-200/55 mb-5">
              Index
            </h3>
            <ul className="space-y-3 text-sm text-ivory-100/80">
              {[
                { href: "/", label: "Home" },
                { href: "/product", label: "Our Product" },
                { href: "/our-story", label: "Our Story" },
                { href: "/recipes", label: "Recipes" },
                { href: "/where-to-buy", label: "Where to Buy" },
                { href: "/contact", label: "Contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-clay-300 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory-200/55 mb-5">
              Information & Policies
            </h3>
            <ul className="space-y-3 text-sm text-ivory-100/80">
              <li>
                <Link href="/pack-info" className="hover:text-clay-300 transition-colors">
                  Packaging QR Guide
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-clay-300 transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-clay-300 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-clay-300 transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-clay-300 transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-clay-300 transition-colors">
                  Refund & Return Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory-200/55 mb-5">
              Direct Channels
            </h3>
            <ul className="space-y-3.5 text-sm text-ivory-100/80">
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-clay-300 transition-colors"
                >
                  <InstagramIcon size={15} className="text-clay-300 shrink-0" />
                  <span>{settings.instagramHandle}</span>
                </a>
              </li>
              {waUrl && (
                <li>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("whatsapp_click", { location: "footer" })}
                    className="inline-flex items-center gap-2.5 hover:text-clay-300 transition-colors"
                  >
                    <WhatsAppIcon size={15} className="text-[#5CD68A] shrink-0" />
                    <span>WhatsApp Support</span>
                  </a>
                </li>
              )}
              {settings.supportPhone && (
                <li>
                  <a
                    href={`tel:${settings.supportPhone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2.5 hover:text-clay-300 transition-colors"
                  >
                    <PhoneIcon size={15} className="text-clay-300 shrink-0" />
                    <span>{settings.supportPhone}</span>
                  </a>
                </li>
              )}
              {settings.businessEmail && (
                <li>
                  <a
                    href={`mailto:${settings.businessEmail}`}
                    className="inline-flex items-center gap-2.5 hover:text-clay-300 transition-colors break-all"
                  >
                    <MailIcon size={15} className="text-clay-300 shrink-0" />
                    <span>{settings.businessEmail}</span>
                  </a>
                </li>
              )}
              {!settings.businessEmail && !settings.supportPhone && (
                <li className="text-xs text-ivory-200/50 leading-relaxed">
                  Phone and email details can be supplied in Admin Settings.{" "}
                  <Link href="/contact" className="underline hover:text-ivory-50">
                    Contact form
                  </Link>{" "}
                  is live.
                </li>
              )}
            </ul>
            {(settings.fssaiLicenseNumber || settings.registeredAddress) && (
              <div className="mt-5 pt-4 border-t border-ivory-100/12 font-mono text-[10px] text-ivory-200/50 space-y-1">
                {settings.legalEntityName && <p>{settings.legalEntityName}</p>}
                {settings.registeredAddress && <p>{settings.registeredAddress}</p>}
                {settings.fssaiLicenseNumber && (
                  <p>FSSAI · {settings.fssaiLicenseNumber}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Monumental Editorial Wordmark Footer Signature */}
        <div className="py-10 sm:py-14 border-b border-ivory-100/12 text-center select-none">
          <Link
            href="/"
            className="font-serif font-normal tracking-[-0.04em] leading-[0.88] text-ivory-50 hover:text-clay-300 transition-colors duration-500 block"
            style={{ fontSize: "clamp(3.6rem, 15.5vw, 15rem)" }}
          >
            Millet <span className="italic">Mom</span>
          </Link>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-200/50">
          <p>
            © {year} {settings.legalEntityName || settings.brandName}. All rights reserved.
          </p>
          <p>Traditional Goodness · Modern Lifestyles</p>
        </div>
      </div>
    </footer>
  );
}
