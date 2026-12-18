"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/components/CartProvider";
import { Reveal } from "@/components/motion";
import { packs } from "@/lib/content";

const single = packs[0].price;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const ease = [0.22, 1, 0.36, 1] as const;

/** "Pick your pack": choose 1 to 4 jars; the jars on the left line up to match. */
export default function PackPicker() {
  const [pick, setPick] = useState(1); // index into packs; the 2 jar pack starts selected
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const router = useRouter();
  const name = useId();

  const pack = packs[pick];
  const total = pack.price * qty;
  const saved = (single * pack.count - pack.price) * qty;
  const label = (n: number) => `${n} jar${n > 1 ? "s" : ""}`;

  return (
    <section className="bg-[#f4f3ec] py-20 md:py-28" aria-labelledby="packs-title">
      <div className="mx-auto max-w-[1300px] px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <h2 id="packs-title" className="font-display text-5xl uppercase leading-none text-ink md:text-8xl">
              Pick your pack
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-base text-ink-soft md:text-right">More jars, lower price per jar.</p>
          </Reveal>
        </div>

        <div className="mt-10 grid items-start gap-8 md:mt-16 md:grid-cols-[1fr_1.05fr] md:gap-14">
          {/* jars line up to match the chosen pack */}
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-2xl bg-gradient-to-b from-[#f7f6f1] to-[#e9e5da] md:sticky md:top-28">
            <div className="absolute inset-x-[12%] bottom-[16%] h-6 rounded-[50%] bg-ink/15 blur-xl" />
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence initial={false}>
                {Array.from({ length: pack.count }).map((_, i) => {
                  const off = i - (pack.count - 1) / 2;
                  return (
                    <motion.div
                      key={i}
                      className="absolute aspect-[327/636] w-[24%]"
                      style={{ zIndex: 10 - i }}
                      initial={{ opacity: 0, y: 40, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1, x: `${off * 78}%` }}
                      exit={{ opacity: 0, y: 30, scale: 0.9 }}
                      transition={{ duration: 0.6, ease }}
                    >
                      <Image src="/jar-cutout.webp" alt="" fill sizes="(min-width:768px) 12vw, 25vw" className="object-contain drop-shadow-[0_18px_22px_rgba(16,48,28,.3)]" />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            <p className="sr-only" aria-live="polite">{label(pack.count)} selected</p>
          </div>

          {/* pack options */}
          <div>
            <div role="radiogroup" aria-label="Pack size" className="border-t border-ink/10">
              {packs.map((p, i) => {
                const on = i === pick;
                const per = Math.round(p.price / p.count);
                const was = single * p.count;
                return (
                  <label
                    key={p.id}
                    className={`group relative flex cursor-pointer items-center gap-5 border-b border-ink/10 px-5 py-5 transition-colors duration-300 md:px-6 ${on ? "border-transparent text-mist" : "hover:bg-ink/[0.03]"}`}
                  >
                    {on && (
                      <motion.span layoutId="pack-on" className="absolute inset-0 rounded-xl bg-ink" transition={{ duration: 0.5, ease }} />
                    )}
                    <input
                      type="radio"
                      name={name}
                      className="peer sr-only"
                      checked={on}
                      onChange={() => setPick(i)}
                    />
                    <span
                      className={`relative grid size-7 shrink-0 place-items-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-sun ${on ? "border-mist bg-mist text-ink" : "border-ink/25"}`}
                    >
                      {on && (
                        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-2xl leading-none md:text-3xl">{label(p.count)}</span>
                        <span className="flex gap-1" aria-hidden>
                          {Array.from({ length: p.count }).map((_, k) => (
                            <span key={k} className={`h-3.5 w-2.5 rounded-[3px] ${on ? "bg-mist/80" : "bg-ink/25"}`} />
                          ))}
                        </span>
                        {p.count === 4 && (
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${on ? "bg-sun text-ink" : "bg-ink text-mist"}`}>
                            Best value
                          </span>
                        )}
                      </span>
                      <span className="mt-2 flex items-center gap-3">
                        <span className={`h-1 w-24 overflow-hidden rounded-full md:w-36 ${on ? "bg-mist/20" : "bg-ink/10"}`}>
                          <span className={`block h-full rounded-full ${on ? "bg-mist" : "bg-ink/50"}`} style={{ width: `${(per / single) * 100}%` }} />
                        </span>
                        <span className={`text-sm ${on ? "text-mist/80" : "text-ink-soft"}`}>{inr(per)} per jar</span>
                      </span>
                    </span>
                    <span className="relative text-right">
                      <span className="block font-display text-2xl leading-none md:text-3xl">{inr(p.price)}</span>
                      {p.count > 1 && <s className={`mt-1 block text-sm ${on ? "text-mist/60" : "text-ink-soft/70"}`}>{inr(was)}</s>}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-8 flex items-end justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-ink-soft">Total</p>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={total}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.35, ease }}
                    className="mt-2 font-display text-5xl leading-none text-ink md:text-6xl"
                  >
                    {inr(total)}
                  </motion.p>
                </AnimatePresence>
                <p className="mt-2 text-sm text-mint">
                  {saved > 0 ? `You save ${inr(saved)} vs single jars` : "Our everyday price"}
                </p>
              </div>
              <div className="text-right">
                <p className="mb-2 text-sm text-ink-soft">Packs</p>
                <div className="flex items-center rounded-full border border-ink/15">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty === 1}
                    aria-label="One pack fewer"
                    className="grid size-11 place-items-center rounded-full text-xl text-ink transition hover:bg-ink/5 disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(9, q + 1))}
                    aria-label="One pack more"
                    className="grid size-11 place-items-center rounded-full text-xl text-ink transition hover:bg-ink/5"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => add({ kind: "pack", id: pack.id, name: pack.name, price: pack.price }, qty)}
                className="flex items-center justify-center gap-2 rounded-full border border-ink/20 px-5 py-4 text-sm font-semibold text-ink transition hover:border-ink active:scale-[0.98]"
              >
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                  <path d="M4 6h12l-1 11H5L4 6zm3 0a3 3 0 016 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
                Add to cart
              </button>
              <button
                type="button"
                onClick={() => {
                  add({ kind: "pack", id: pack.id, name: pack.name, price: pack.price }, qty);
                  router.push("/checkout");
                }}
                className="rounded-full bg-ink px-5 py-4 text-sm font-semibold text-mist transition hover:bg-mint active:scale-[0.98]"
              >
                Buy {label(pack.count * qty)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
