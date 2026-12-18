"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { OrderResult } from "@/lib/orders";

type Order = Extract<OrderResult, { ok: true }>["order"];
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const ease = [0.22, 1, 0.36, 1] as const;

export default function OrderPlaced() {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  // the order is handed over from checkout in this tab only, so it never sits in the URL
  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      setOrder(JSON.parse(sessionStorage.getItem("inhale-last-order") ?? "null"));
    } catch {
      setOrder(null);
    }
  }, []);

  if (order === undefined) return <div className="min-h-svh" aria-busy="true" />;

  if (!order)
    return (
      <section className="mx-auto flex min-h-[80svh] max-w-md flex-col items-center justify-center px-6 pt-24 text-center">
        <h1 className="font-display text-4xl text-ink">No order to show</h1>
        <p className="mt-2 text-ink-soft">Your order details are shown once, right after you place an order.</p>
        <Link href="/shop" className="mt-8 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-mist transition-colors hover:bg-mint">
          Go to the shop
        </Link>
      </section>
    );

  return (
    <section className="mx-auto max-w-2xl px-5 pb-24 pt-28 md:pt-36">
      <div className="flex flex-col items-center text-center">
        <motion.span
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="grid size-20 place-items-center rounded-full bg-sun text-ink shadow-[0_18px_40px_-16px_rgba(245,220,28,.9)]"
        >
          <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.5, ease }} />
          </svg>
        </motion.span>
        <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7, ease }} className="mt-7 font-display text-5xl leading-none text-ink md:text-6xl">
          Thank you, {order.name.split(" ")[0]}
        </motion.h1>
        <p className="mt-4 text-ink-soft">
          Your order <span className="font-semibold text-ink">{order.number}</span> is placed. Keep this number in case you need to ask about your order.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7, ease }} className="mt-10 rounded-[2rem] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(16,48,28,.45)]">
        <ul className="divide-y divide-ink/8">
          {order.lines.map((l) => (
            <li key={l.name} className="flex justify-between gap-4 py-3 text-sm">
              <span className="text-ink">
                {l.qty} × {l.name}
              </span>
              <span className="tabular-nums text-ink">{inr(l.qty * l.price)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Shipping</dt>
            <dd className="tabular-nums text-ink">{order.shipping ? inr(order.shipping) : "Free"}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="font-semibold text-ink">To pay on delivery</dt>
            <dd className="text-2xl font-semibold tabular-nums text-ink">{inr(order.total)}</dd>
          </div>
        </dl>
        <div className="mt-6 grid gap-4 rounded-2xl bg-mist p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-ink-soft">Delivering to</p>
            <p className="mt-1 text-ink">{order.address}</p>
          </div>
          <div>
            <p className="text-xs text-ink-soft">Paying by</p>
            <p className="mt-1 text-ink">{order.method}, when it arrives</p>
            <p className="mt-2 text-xs text-ink-soft">Contact number</p>
            <p className="mt-1 tabular-nums text-ink">{order.phone}</p>
          </div>
        </div>
      </motion.div>

      <div className="mt-8 flex justify-center">
        <Link href="/" className="rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-mist transition-colors hover:bg-mint">
          Back to home
        </Link>
      </div>
    </section>
  );
}
