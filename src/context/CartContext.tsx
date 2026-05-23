"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { BRAND } from "@/lib/constants";

export type PurchaseMode = "one-time" | "subscription";

interface CartContextValue {
  quantity: number;
  isOpen: boolean;
  purchaseMode: PurchaseMode;
  subtotal: number;
  setQuantity: (q: number) => void;
  setPurchaseMode: (mode: PurchaseMode) => void;
  addToCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const SUBSCRIPTION_DISCOUNT = 0.15;

export function CartProvider({ children }: { children: ReactNode }) {
  const [quantity, setQuantity] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState<PurchaseMode>("one-time");

  const unitPrice = useMemo(() => {
    const base = BRAND.price;
    return purchaseMode === "subscription"
      ? Math.round(base * (1 - SUBSCRIPTION_DISCOUNT))
      : base;
  }, [purchaseMode]);

  const subtotal = unitPrice * quantity;

  const addToCart = useCallback(() => {
    setIsOpen(true);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((o) => !o), []);

  const value = useMemo(
    () => ({
      quantity,
      isOpen,
      purchaseMode,
      subtotal,
      setQuantity,
      setPurchaseMode,
      addToCart,
      openCart,
      closeCart,
      toggleCart,
    }),
    [
      quantity,
      isOpen,
      purchaseMode,
      subtotal,
      addToCart,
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
