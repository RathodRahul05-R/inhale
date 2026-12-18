"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { itemKey, MAX_QTY, useCart, type CartItem } from "./CartProvider";
import { FREE_SHIPPING_OVER as FREE_SHIPPING, SHIPPING_FEE } from "@/lib/content";

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const ease = [0.22, 1, 0.36, 1] as const;

export default function CartDrawer() {
  const { items, subtotal, isOpen, close, count } = useCart();
  const path = usePathname();
  const panel = useRef<HTMLDivElement>(null);

  // close when the page changes, on Escape, and lock page scroll while open
  useEffect(() => close(), [path, close]);
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => panel.current?.querySelector<HTMLElement>("button, a")?.focus(), 60);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      prev?.focus();
    };
  }, [isOpen, close]);

  const left = FREE_SHIPPING - subtotal;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200]">
          <motion.div className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-mist shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease }}
          >
            <header className="flex items-center justify-between px-6 pb-4 pt-6">
              <h2 className="font-display text-3xl text-ink">
                Your bag {count > 0 && <span className="align-top text-base text-ink-soft">({count})</span>}
              </h2>
              <button onClick={close} aria-label="Close bag" className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/6 focus-visible:outline-2 focus-visible:outline-mint">
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <Image src="/jar-cutout.webp" alt="" width={90} height={175} className="w-16 opacity-80" />
                <p className="mt-6 text-lg font-semibold text-ink">Your bag is empty</p>
                <p className="mt-1 text-sm text-ink-soft">Pick a scent or a pack to get started.</p>
                <Link href="/shop" className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-mist transition-colors hover:bg-mint">
                  Go to the shop
                </Link>
              </div>
            ) : (
              <>
                {/* free shipping progress, only once a shipping fee is set */}
                {SHIPPING_FEE > 0 && (
                <div className="mx-6 rounded-2xl bg-white px-4 py-3">
                  <p className="text-sm text-ink">
                    {left > 0 ? (
                      <>
                        Add <span className="font-semibold">{inr(left)}</span> more for free shipping
                      </>
                    ) : (
                      <span className="font-semibold text-deep">Your order ships free</span>
                    )}
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/8">
                    <motion.div
                      className="h-full origin-left rounded-full bg-mint"
                      initial={false}
                      animate={{ scaleX: Math.min(1, subtotal / FREE_SHIPPING) }}
                      transition={{ duration: 0.6, ease }}
                    />
                  </div>
                </div>
                )}

                <ul className="mt-4 flex-1 space-y-3 overflow-y-auto px-6 pb-4">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <Line key={itemKey(i)} item={i} />
                    ))}
                  </AnimatePresence>
                </ul>

                <footer className="border-t border-ink/10 bg-white px-6 py-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-ink-soft">Subtotal</span>
                    <span className="text-2xl font-semibold tabular-nums text-ink">{inr(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">{SHIPPING_FEE > 0 ? "Shipping is added at checkout." : "Shipping is free."}</p>
                  <Link
                    href="/checkout"
                    className="group mt-4 flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-semibold text-mist transition-colors hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                  >
                    Checkout
                    <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                  <button onClick={close} className="mt-2 w-full rounded-full py-2.5 text-sm text-ink-soft transition-colors hover:text-ink">
                    Keep shopping
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function Line({ item }: { item: CartItem }) {
  const { setQty, remove } = useCart();
  const k = itemKey(item);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.35, ease }}
      className="flex gap-4 rounded-2xl bg-white p-3"
    >
      <span className="grid size-20 shrink-0 place-items-center rounded-xl" style={{ background: item.swatch ? `${item.swatch}22` : "#f4f3ec" }}>
        <Image src="/jar-cutout.webp" alt="" width={40} height={78} className="h-14 w-auto" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{item.name}</p>
            <p className="text-xs text-ink-soft">{item.kind === "pack" ? "Pack, mix any scents" : `${inr(item.price)} per jar`}</p>
          </div>
          <p className="font-semibold tabular-nums text-ink">{inr(item.price * item.qty)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center rounded-full border border-ink/15">
            <button
              onClick={() => setQty(k, item.qty - 1)}
              disabled={item.qty <= 1}
              aria-label={`One fewer ${item.name}`}
              className="grid size-8 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 disabled:opacity-30"
            >
              −
            </button>
            <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
              {item.qty}
            </span>
            <button
              onClick={() => setQty(k, item.qty + 1)}
              disabled={item.qty >= MAX_QTY}
              aria-label={`One more ${item.name}`}
              className="grid size-8 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 disabled:opacity-30"
            >
              +
            </button>
          </div>
          <button onClick={() => remove(k)} className="rounded-full px-2 py-1 text-xs font-medium text-ink-soft underline-offset-4 transition-colors hover:text-[#a93226] hover:underline">
            Remove
          </button>
        </div>
      </div>
    </motion.li>
  );
}
