"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  title: string;
  variantLabel: string;
  price: number;
  compareAtPrice?: number | null;
  imageUrl: string;
  quantity: number;
  maxStock: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  refreshFromServer: () => Promise<void>;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "hari_vastra_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const isAuthRef = useRef(false);

  const mergeItems = (local: CartItem[], remote: CartItem[]): CartItem[] => {
    const map = new Map<string, CartItem>();
    for (const item of remote) {
      map.set(item.variantId, item);
    }
    for (const item of local) {
      const existing = map.get(item.variantId);
      if (existing) {
        map.set(item.variantId, {
          ...existing,
          quantity: Math.min(
            Math.max(existing.quantity, item.quantity),
            Math.max(1, existing.maxStock)
          ),
        });
      } else {
        map.set(item.variantId, item);
      }
    }
    return Array.from(map.values());
  };

  const refreshFromServer = async () => {
    try {
      let local: CartItem[] = [];
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) local = JSON.parse(saved);
      } catch {
        // ignore
      }
      const res = await fetch("/api/cart");
      if (!res.ok) return;
      const data = await res.json();
      if (data.authenticated) {
        isAuthRef.current = true;
        const merged = mergeItems(local, data.items ?? []);
        setItems(merged);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: merged.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              quantity: i.quantity,
            })),
          }),
        });
      } else {
        isAuthRef.current = false;
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    refreshFromServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }

    if (!isAuthRef.current) return;
    const handle = setTimeout(() => {
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      }).catch(() => {});
    }, 400);
    return () => clearTimeout(handle);
  }, [items, hydrated]);

  const addItem = (incoming: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.variantId === incoming.variantId);
      if (idx >= 0) {
        const next = [...prev];
        const newQty = Math.min(
          next[idx].quantity + incoming.quantity,
          Math.max(1, incoming.maxStock)
        );
        next[idx] = { ...next[idx], quantity: newQty };
        return next;
      }
      return [...prev, incoming];
    });
    setIsOpen(true);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.min(quantity, Math.max(1, i.maxStock)) }
          : i
      )
    );
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshFromServer,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
