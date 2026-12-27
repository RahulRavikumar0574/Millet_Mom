"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  ShoppingBagIcon,
  MenuIcon,
  CloseIcon,
  WhatsAppIcon,
  InstagramIcon,
} from "@/components/ui/Icons";
import { useCart } from "@/context/CartContext";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";
import { EDITORIAL_EASE, ScrollProgressRule } from "@/components/motion/EditorialMotion";
import { clsx } from "clsx";

const NAV_LINKS = [
  { href: "/", label: "Index" },
  { href: "/product", label: "Product" },
  { href: "/our-story", label: "Story" },
  { href: "/recipes", label: "Recipes" },
  { href: "/where-to-buy", label: "Stockists" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { settings } = useSiteData();
  const { totalQuantity, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Millet Mom! I have an enquiry about your health mix powder."
  );

  return (
    <header className="sticky top-0 z-50 w-full">
      <ScrollProgressRule />

      {/* Quiet Editorial Announcement Strip */}
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-ink text-ivory-100/90 border-b border-ivory-100/10">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-2 text-center font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.2em] leading-snug">
            {settings.announcementLink ? (
              <Link
                href={settings.announcementLink}
                className="hover:text-clay-300 transition-colors"
              >
                {settings.announcementText}
              </Link>
            ) : (
              <span>{settings.announcementText}</span>
            )}
          </div>
        </div>
      )}

      {/* Architectural Masthead Navigation */}
      <div
        className={clsx(
          "border-b transition-all duration-300",
          scrolled
            ? "bg-ivory-50/95 backdrop-blur-md border-ink/15"
            : "bg-ivory-100/92 backdrop-blur-sm border-ink/12"
        )}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 flex items-center justify-between h-[62px] sm:h-[74px] gap-2 sm:gap-4 min-w-0">
          <BrandLogo />

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clsx(
                    "relative py-1 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap",
                    isActive
                      ? "text-clay-500 font-medium"
                      : "text-ink/75 hover:text-ink"
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-rule"
                      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-clay-500"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart (${totalQuantity} items)`}
              className="inline-flex items-center gap-1.5 sm:gap-2 border border-ink/25 bg-transparent px-2.5 sm:px-3.5 py-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-ink hover:border-ink hover:bg-ink hover:text-ivory-50 transition-colors min-h-[38px] sm:min-h-[40px]"
            >
              <ShoppingBagIcon size={15} />
              <span className="hidden sm:inline">Cart</span>
              <span className="tabular-nums opacity-85">
                ({String(totalQuantity).padStart(2, "0")})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden inline-flex items-center justify-center w-[38px] h-[38px] border border-ink/25 text-ink hover:bg-ink hover:text-ivory-50 transition-colors shrink-0"
            >
              <MenuIcon size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Height Editorial Mobile Index Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[70] bg-ink/55 backdrop-blur-[2px] lg:hidden"
              aria-hidden="true"
            />
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="fixed top-0 right-0 bottom-0 z-[80] w-[88vw] max-w-sm bg-ink text-ivory-100 flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-ivory-100/15">
                <BrandLogo tone="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-10 h-10 border border-ivory-100/20 text-ivory-100 hover:bg-ivory-100 hover:text-ink transition-colors"
                >
                  <CloseIcon size={19} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
                <ul className="divide-y divide-ivory-100/12 border-y border-ivory-100/12">
                  {NAV_LINKS.map((link, idx) => {
                    const isActive =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={clsx(
                            "flex items-baseline justify-between py-4 transition-colors",
                            isActive
                              ? "text-clay-300"
                              : "text-ivory-100 hover:text-clay-300"
                          )}
                        >
                          <span className="font-serif text-3xl tracking-[-0.02em]">
                            {link.label}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.2em] text-ivory-200/50">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-8 space-y-3">
                  <Link
                    href="/product"
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center bg-clay-500 text-ivory-50 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-clay-600 transition-colors"
                  >
                    Shop Health Mix
                  </Link>
                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("whatsapp_click", { location: "mobile_menu" })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 border border-ivory-100/25 text-ivory-100 py-3 font-mono text-[11px] uppercase tracking-[0.18em] hover:border-ivory-100 transition-colors"
                    >
                      <WhatsAppIcon size={15} />
                      WhatsApp Order
                    </a>
                  ) : (
                    <Link
                      href="/contact"
                      onClick={() => setMobileOpen(false)}
                      className="w-full inline-flex items-center justify-center border border-ivory-100/25 text-ivory-100 py-3 font-mono text-[11px] uppercase tracking-[0.18em]"
                    >
                      Contact Us
                    </Link>
                  )}
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-200/65 hover:text-ivory-50 py-2"
                  >
                    <InstagramIcon size={14} />
                    {settings.instagramHandle}
                  </a>
                </div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
