"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCart, type PurchaseMode } from "@/context/CartContext";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

export function StickyCart() {
  const {
    isOpen,
    closeCart,
    quantity,
    setQuantity,
    purchaseMode,
    setPurchaseMode,
    subtotal,
    addToCart,
  } = useCart();

  const whatsappCheckout = () => {
    const msg = encodeURIComponent(
      `Hi! I'd like to order ${quantity}x ${BRAND.productName} (${purchaseMode}). Total: ${BRAND.currency}${subtotal}`
    );
    window.open(`https://wa.me/${BRAND.whatsapp}?text=${msg}`, "_blank");
  };

  return (
    <>
      {/* Sticky bar */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 2, duration: 0.8 }}
      >
        <div className="glass-dark mx-4 mb-4 rounded-2xl p-4 flex items-center justify-between shadow-2xl">
          <div>
            <p className="text-xs text-sand-300 uppercase tracking-wider">Daily Ritual Mix</p>
            <p className="font-serif text-lg text-cream-100">
              {BRAND.currency}
              {BRAND.price}
            </p>
          </div>
          <Button size="sm" onClick={addToCart}>
            Add to Cart
          </Button>
        </div>
      </motion.div>

      {/* Cart drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[60] bg-matte-900/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeCart}
            />
            <motion.aside
              className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md bg-cream-100 dark:bg-matte-100 shadow-2xl flex flex-col"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              data-lenis-prevent
            >
              <div className="p-6 border-b border-matte-100/10 dark:border-cream-100/10 flex justify-between items-center">
                <h2 className="font-serif text-2xl">Your Ritual</h2>
                <button onClick={closeCart} className="text-2xl opacity-60 hover:opacity-100" aria-label="Close">
                  ×
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex gap-4">
                  <div className="w-24 h-32 rounded-xl bg-gradient-to-br from-sand-200 to-forest-200 flex items-center justify-center text-4xl shrink-0">
                    🌾
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif text-xl">{BRAND.productName}</h3>
                    <p className="text-sm text-matte-50/60 dark:text-cream-100/50 mt-1">
                      500g · 30 servings
                    </p>
                    <div className="flex items-center gap-3 mt-4">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-8 h-8 rounded-full border flex items-center justify-center"
                      >
                        −
                      </button>
                      <span className="w-8 text-center tabular-nums">{quantity}</span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-8 h-8 rounded-full border flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-widest text-matte-50/50">Purchase option</p>
                  {(["one-time", "subscription"] as PurchaseMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setPurchaseMode(mode)}
                      className={clsx(
                        "w-full p-4 rounded-xl border text-left transition-all",
                        purchaseMode === mode
                          ? "border-forest-500 bg-forest-50/50 dark:border-terracotta-300 dark:bg-terracotta-300/10"
                          : "border-matte-100/10"
                      )}
                    >
                      <span className="font-medium capitalize">
                        {mode === "subscription" ? "Subscribe & Save 15%" : "One-time purchase"}
                      </span>
                      {mode === "subscription" && (
                        <span className="block text-sm text-forest-500 dark:text-terracotta-200 mt-1">
                          Delivered monthly · Cancel anytime
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-sand-100/50 dark:bg-matte-50/30">
                  <p className="text-sm font-medium">Wellness Bundle</p>
                  <p className="text-xs text-matte-50/60 mt-1">
                    Add Ritual Scoop + Shaker — ₹299 (save ₹150)
                  </p>
                  <button className="mt-3 text-sm text-forest-500 dark:text-terracotta-200 underline">
                    Add bundle
                  </button>
                </div>
              </div>

              <div className="p-6 border-t border-matte-100/10 space-y-4">
                <div className="flex justify-between text-lg">
                  <span>Subtotal</span>
                  <span className="font-serif">
                    {BRAND.currency}
                    {subtotal}
                  </span>
                </div>
                <Button className="w-full" size="lg" onClick={whatsappCheckout}>
                  Quick Checkout via WhatsApp
                </Button>
                <p className="text-xs text-center text-matte-50/50">
                  Free shipping on orders above ₹799
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
