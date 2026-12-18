"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import CartDrawer from "./CartDrawer";

/** a jar of one scent, or a pack from the packs list */
export type CartItem = {
  kind: "jar" | "pack";
  id: string;
  name: string;
  /** shown in the bag; the server works out the real price at checkout */
  price: number;
  qty: number;
  swatch?: string;
};

export const MAX_QTY = 20;
const KEY = "inhale-bag";
export const itemKey = (i: Pick<CartItem, "kind" | "id">) => `${i.kind}:${i.id}`;

type Cart = {
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  isOpen: boolean;
};

const CartContext = createContext<Cart | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

function load(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((i) => (i?.kind === "jar" || i?.kind === "pack") && typeof i.id === "string" && typeof i.name === "string")
      .map((i) => ({ ...i, qty: Math.min(MAX_QTY, Math.max(1, Math.floor(Number(i.qty) || 1))), price: Number(i.price) || 0 }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  // the bag survives reloads and is shared between tabs
  useEffect(() => {
    setItems(load());
    setReady(true);
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(load());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((list) => {
      const k = itemKey(item);
      const found = list.find((i) => itemKey(i) === k);
      if (found) return list.map((i) => (itemKey(i) === k ? { ...i, ...item, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
      return [...list, { ...item, qty: Math.min(MAX_QTY, qty) }];
    });
    setToast({ id: Date.now(), text: `${qty} × ${item.name} added to your bag` });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((list) => list.map((i) => (itemKey(i) === key ? { ...i, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : i)));
  }, []);
  const remove = useCallback((key: string) => setItems((list) => list.filter((i) => itemKey(i) !== key)), []);
  const clear = useCallback(() => setItems([]), []);
  const open = useCallback(() => {
    setToast(null);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo<Cart>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      ready,
      add,
      setQty,
      remove,
      clear,
      open,
      close,
      isOpen,
    }),
    [items, ready, add, setQty, remove, clear, open, close, isOpen],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[60] lg:bottom-6 flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 12, filter: "blur(8px)" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-sm text-mist shadow-xl"
            >
              <span className="grid size-5 place-items-center rounded-full bg-sun text-[11px] font-bold text-ink">✓</span>
              {toast.text}
              <button
                onClick={open}
                className="rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-sun"
              >
                View bag
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CartContext.Provider>
  );
}
