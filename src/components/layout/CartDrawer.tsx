"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/context/CartContext";
import { useSiteData } from "@/context/SiteDataContext";
import { Button } from "@/components/ui/Button";
import {
  CloseIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
  ShoppingBagIcon,
  WhatsAppIcon,
  ArrowRightIcon,
} from "@/components/ui/Icons";
import { formatInr } from "@/lib/format";
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";
import { EDITORIAL_EASE } from "@/components/motion/EditorialMotion";

export function CartDrawer() {
  const { settings } = useSiteData();
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotalInr,
    shippingInr,
    totalInr,
    hasUnverifiedPrice,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeCart]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildCartWhatsAppMessage({
      items,
      subtotalInr,
      shippingInr,
    })
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[75] bg-ink/50 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="fixed right-0 top-0 bottom-0 z-[85] w-full max-w-md bg-ivory-50 border-l border-ink/15 flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-ink/15">
              <div className="flex items-baseline gap-3">
                <h2 className="font-serif text-3xl font-normal text-ink">Your Bag</h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                  ({items.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="w-10 h-10 border border-ink/20 flex items-center justify-center hover:bg-ink hover:text-ivory-50 text-ink transition-colors"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
                <ShoppingBagIcon size={28} className="text-ink/35 mb-5" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay-500 mb-2">
                  Empty Selection
                </p>
                <h3 className="font-serif text-3xl text-ink mb-3">
                  Nothing in your bag yet
                </h3>
                <p className="text-sm text-ink-muted mb-8 max-w-xs leading-relaxed">
                  Begin with our single signature Millet Mom Health Mix Powder.
                </p>
                <Button href="/product" onClick={closeCart}>
                  View Product
                  <ArrowRightIcon size={15} />
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-6 divide-y divide-ink/12">
                  {items.map((item) => (
                    <div key={item.variantId} className="flex gap-4 py-5 first:pt-0">
                      <div className="relative w-20 h-24 overflow-hidden bg-ivory-200 border border-ink/10 shrink-0">
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href="/product"
                              onClick={closeCart}
                              className="font-serif text-xl text-ink hover:text-clay-500 leading-tight block"
                            >
                              {item.productName}
                            </Link>
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mt-1">
                              {item.variantLabel}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label={`Remove ${item.productName}`}
                            className="p-1 text-ink/40 hover:text-red-800 transition-colors shrink-0"
                          >
                            <TrashIcon size={15} />
                          </button>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-ink/25">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center text-ink hover:bg-ink hover:text-ivory-50 transition-colors"
                            >
                              <MinusIcon size={13} />
                            </button>
                            <span className="w-9 text-center font-mono text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center text-ink hover:bg-ink hover:text-ivory-50 transition-colors"
                            >
                              <PlusIcon size={13} />
                            </button>
                          </div>
                          <p className="font-mono text-xs text-ink tabular-nums">
                            {item.unitPriceInr !== null
                              ? formatInr(item.unitPriceInr * item.quantity)
                              : "TBC"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-6 py-6 border-t border-ink/15 bg-ivory-100 space-y-5">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-ink-muted">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
                        Subtotal
                      </span>
                      <span className="tabular-nums text-ink">
                        {subtotalInr !== null ? formatInr(subtotalInr) : "Confirmed on enquiry"}
                      </span>
                    </div>
                    {!hasUnverifiedPrice && (
                      <div className="flex justify-between text-ink-muted">
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
                          Shipping
                        </span>
                        <span className="tabular-nums">
                          {shippingInr === 0 ? "Free / TBC" : formatInr(shippingInr)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-3 border-t border-ink/15 font-serif text-2xl text-ink">
                      <span>Total</span>
                      <span className="tabular-nums">
                        {totalInr !== null ? formatInr(totalInr) : "TBC"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <Button
                      href="/checkout"
                      fullWidth
                      size="lg"
                      onClick={closeCart}
                    >
                      Proceed to Checkout
                      <ArrowRightIcon size={15} />
                    </Button>
                    {whatsappUrl && (
                      <Button
                        href={whatsappUrl}
                        external
                        variant="whatsapp"
                        fullWidth
                        onClick={() =>
                          trackEvent("whatsapp_click", { location: "cart_drawer" })
                        }
                      >
                        <WhatsAppIcon size={15} />
                        Order via WhatsApp
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
