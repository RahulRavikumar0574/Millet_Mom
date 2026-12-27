"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSiteData } from "@/context/SiteDataContext";
import { useToast } from "@/context/ToastContext";
import { trackEvent } from "@/lib/analytics";

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  unitPriceInr: number | null;
  imageUrl: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  isOpen: boolean;
  hasUnverifiedPrice: boolean;
  subtotalInr: number | null;
  shippingInr: number;
  totalInr: number | null;
  addItem: (variantId: string, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const STORAGE_KEY = "mm_cart_v2";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { product, settings } = useSiteData();
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted cart and reconcile with live product catalog
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{ variantId: string; quantity: number }>;
        if (Array.isArray(parsed)) {
          const reconciled: CartItem[] = [];
          const primaryImage =
            product.images.find((img) => img.isPrimary)?.url ||
            product.images[0]?.url ||
            "/images/product-pouch.jpg";
          for (const entry of parsed) {
            const variant = product.variants.find((v) => v.id === entry.variantId);
            if (!variant || !variant.isAvailable) continue;
            const qty = Math.min(50, Math.max(1, Math.floor(Number(entry.quantity) || 1)));
            reconciled.push({
              productId: product.id,
              productSlug: product.slug,
              productName: product.name,
              variantId: variant.id,
              variantLabel: variant.label,
              unitPriceInr: product.isPriceVerified ? variant.priceInr : null,
              imageUrl: primaryImage,
              quantity: qty,
            });
          }
          setItems(reconciled);
        }
      }
    } catch {
      // ignore invalid localStorage
    } finally {
      setHydrated(true);
    }
  }, [product]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const compact = items.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (variantId: string, quantity = 1, openDrawer = true) => {
      const variant =
        product.variants.find((v) => v.id === variantId) ||
        product.variants.find((v) => v.isDefault) ||
        product.variants[0];
      if (!variant || !variant.isAvailable || !product.isAvailable) {
        showToast("This pack is currently unavailable.", "error");
        return;
      }

      const safeQty = Math.min(50, Math.max(1, Math.floor(quantity)));
      const primaryImage =
        product.images.find((img) => img.isPrimary)?.url ||
        product.images[0]?.url ||
        "/images/product-pouch.jpg";
      const unitPrice = product.isPriceVerified ? variant.priceInr : null;

      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === variant.id);
        if (existing) {
          return prev.map((i) =>
            i.variantId === variant.id
              ? {
                  ...i,
                  quantity: Math.min(50, i.quantity + safeQty),
                  unitPriceInr: unitPrice,
                }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            variantId: variant.id,
            variantLabel: variant.label,
            unitPriceInr: unitPrice,
            imageUrl: primaryImage,
            quantity: safeQty,
          },
        ];
      });

      trackEvent("add_to_cart", {
        currency: "INR",
        value: unitPrice !== null ? unitPrice * safeQty : 0,
        items: [
          {
            item_id: variant.sku,
            item_name: product.name,
            item_variant: variant.label,
            quantity: safeQty,
            price: unitPrice ?? undefined,
          },
        ],
      });

      showToast(`Added ${safeQty} × ${product.name} to your cart.`, "success");
      if (openDrawer) setIsOpen(true);
    },
    [product, showToast]
  );

  const updateQuantity = useCallback(
    (variantId: string, quantity: number) => {
      const safeQty = Math.min(50, Math.floor(quantity));
      if (safeQty <= 0) {
        setItems((prev) => {
          const removed = prev.find((i) => i.variantId === variantId);
          if (removed) {
            trackEvent("remove_from_cart", {
              items: [{ item_id: removed.variantId, item_name: removed.productName }],
            });
          }
          return prev.filter((i) => i.variantId !== variantId);
        });
        return;
      }
      setItems((prev) =>
        prev.map((i) => (i.variantId === variantId ? { ...i, quantity: safeQty } : i))
      );
    },
    []
  );

  const removeItem = useCallback(
    (variantId: string) => {
      setItems((prev) => {
        const removed = prev.find((i) => i.variantId === variantId);
        if (removed) {
          trackEvent("remove_from_cart", {
            items: [{ item_id: removed.variantId, item_name: removed.productName }],
          });
        }
        return prev.filter((i) => i.variantId !== variantId);
      });
      showToast("Item removed from cart.", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((v) => !v), []);

  const totalQuantity = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const hasUnverifiedPrice = useMemo(
    () => items.some((i) => i.unitPriceInr === null || i.unitPriceInr <= 0),
    [items]
  );

  const subtotalInr = useMemo(() => {
    if (items.length === 0) return 0;
    if (hasUnverifiedPrice) return null;
    return (
      Math.round(
        items.reduce((sum, i) => sum + (i.unitPriceInr ?? 0) * i.quantity, 0) * 100
      ) / 100
    );
  }, [items, hasUnverifiedPrice]);

  const shippingInr = useMemo(() => {
    if (subtotalInr === null || subtotalInr <= 0) return 0;
    if (
      settings.freeShippingAboveInr !== null &&
      subtotalInr >= settings.freeShippingAboveInr
    ) {
      return 0;
    }
    return Math.max(0, Math.round(settings.shippingFlatFeeInr));
  }, [subtotalInr, settings.freeShippingAboveInr, settings.shippingFlatFeeInr]);

  const totalInr = useMemo(() => {
    if (subtotalInr === null) return null;
    return Math.round((subtotalInr + shippingInr) * 100) / 100;
  }, [subtotalInr, shippingInr]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalQuantity,
      isOpen,
      hasUnverifiedPrice,
      subtotalInr,
      shippingInr,
      totalInr,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      toggleCart,
    }),
    [
      items,
      totalQuantity,
      isOpen,
      hasUnverifiedPrice,
      subtotalInr,
      shippingInr,
      totalInr,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      toggleCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
