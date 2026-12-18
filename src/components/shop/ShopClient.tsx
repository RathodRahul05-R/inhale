"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCart } from "@/components/CartProvider";
import { BenefitIcon, BotanicalIcon } from "@/components/Icons";
import BottleFan from "@/components/shop/BottleFan";
import { benefits, botanicals, packs } from "@/lib/content";
import type { ShopProduct } from "@/lib/admin/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ShopViewer = dynamic(() => import("@/components/three/ShopViewer"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-ink/40">Preparing your jar…</div>,
});

const ease = [0.22, 1, 0.36, 1] as const;

// shown only if the owner hides every product
const fallback = { id: "none", name: "Coming soon", notes: "", note: "New scents are on the way", description: "", images: [] as string[], price: 179, stock: 0, cap: "#3aa82a", body: "#57c335", swatch: "#4cb82e" };

export default function ShopClient({ products }: { products: ShopProduct[] }) {
  const { add } = useCart();
  // products come from the owner panel; notes are written "A · B · C"
  const scents = products.map((p) => ({ ...p, note: p.notes }));
  const [picked, setPicked] = useState(scents[0]?.id);
  const scent = scents.find((s) => s.id === picked) ?? scents[0] ?? fallback;
  const soldOut = scent.stock <= 0;
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState<string | null>("inside");
  const grid = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from(".pack", {
        y: 80,
        autoAlpha: 0,
        filter: "blur(10px)",
        stagger: 0.12,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: grid.current, start: "top 80%" },
      });
    },
    { scope: grid },
  );

  return (
    <>
      {/* product hero */}
      <section className="mx-auto grid max-w-[1400px] gap-10 px-6 pt-24 md:grid-cols-[1.15fr_1fr] md:px-10 md:pt-28">
        <div className="relative h-[60svh] md:sticky md:top-20 md:h-[calc(100svh-6rem)]">
          <motion.div
            key={scent.id}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, ease }}
            className="absolute left-1/2 top-1/2 aspect-square w-[min(86%,72vh)] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${scent.swatch}33 45%, ${scent.swatch}66 100%)` }}
          />
          {scent.images.length ? (
            // the owner's own photos, uploaded in the admin panel
            <Gallery key={`photos-${scent.id}`} images={scent.images} name={scent.name} />
          ) : (
            <>
              <ShopViewer cap={scent.cap} body={scent.body} spinKey={scent.id} />
              <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.3em] text-ink/40">
                <span className="[@media(pointer:coarse)]:hidden">Drag to turn</span><span className="hidden [@media(pointer:coarse)]:inline">Swipe sideways to turn</span>
              </p>
            </>
          )}
        </div>

        <div className="pb-24 md:pt-16">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="text-sm font-medium text-mint">
            Thai herbal inhaler, made with 10+ botanicals
          </motion.p>
          <h1 className="mt-4 overflow-hidden font-display text-6xl leading-[0.95] md:text-8xl">
            <motion.span className="block" initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 1.1, ease }}>
              INHALE
            </motion.span>
          </h1>
          <AnimatePresence mode="wait">
            <motion.p
              key={scent.id}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.4 }}
              className="mt-4 text-lg text-ink-soft"
            >
              <span className="font-medium text-ink">{scent.name}</span>, with {scent.note.replace(/ · /g, ", ").replace(/, ([^,]+)$/, " and $1").toLowerCase()}
              {scent.description && <span className="mt-3 block max-w-prose whitespace-pre-line text-base">{scent.description}</span>}
            </motion.p>
          </AnimatePresence>

          <div className="mt-8 flex items-baseline gap-3">
            <p className="text-3xl font-semibold tabular-nums">₹{(scent.price * qty).toLocaleString("en-IN")}</p>
            <p className="text-sm text-ink-soft">{soldOut ? "Sold out for now" : qty > 1 ? `${qty} jars at ₹${scent.price} each` : "per jar"} · free shipping</p>
          </div>

          <fieldset className="mt-8">
            <legend className="mb-3 text-sm text-ink-soft">Scent: <span className="font-medium text-ink">{scent.name}</span></legend>
            <div className="flex flex-wrap gap-2">
              {scents.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setPicked(s.id)}
                  aria-pressed={s.id === scent.id}
                  className={`relative flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    s.id === scent.id ? "border-ink bg-white" : "border-ink/15 hover:border-ink/40 hover:bg-white/60"
                  }`}
                >
                  <span className="size-3.5 rounded-full" style={{ background: s.swatch }} />
                  {s.name}
                  {s.id === scent.id && <motion.span layoutId="scent-ring" className="absolute inset-0 rounded-full ring-2 ring-mint/40" />}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex gap-3">
            <div className="flex items-center rounded-full border border-ink/15">
              <button aria-label="Less" onClick={() => setQty((q) => Math.max(1, q - 1))} className="size-12 text-lg">−</button>
              <span className="w-6 text-center tabular-nums">{qty}</span>
              <button aria-label="More" onClick={() => setQty((q) => q + 1)} className="size-12 text-lg">+</button>
            </div>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => add({ kind: "jar", id: scent.id, name: `INHALE ${scent.name}`, price: scent.price, swatch: scent.swatch }, qty)}
              disabled={soldOut || !products.length}
              className="flex-1 rounded-full bg-ink px-8 text-sm font-medium text-mist transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:bg-ink/40"
            >
              {soldOut ? "Sold out" : "Add to bag"}
            </motion.button>
          </div>

          <ul className="mt-10 grid grid-cols-3 gap-x-2 gap-y-5 border-y border-ink/10 py-7 text-center text-xs text-ink-soft sm:grid-cols-5">
            {benefits.map((b) => (
              <li key={b.key} className="flex flex-col items-center gap-2.5">
                <span className="grid size-11 place-items-center rounded-full bg-mint/10">
                  <BenefitIcon name={b.key} className="size-5 text-mint" />
                </span>
                {b.title}
              </li>
            ))}
          </ul>

          {[
            {
              id: "inside",
              title: "What's inside",
              body: (
                <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {botanicals.map((b) => (
                    <li key={b.key} className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white shadow-[0_6px_14px_-8px_rgba(16,48,28,.35)]">
                        <BotanicalIcon name={b.key} className="size-6" />
                      </span>
                      <span>
                        <span className="block font-medium text-ink">{b.name}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{b.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ),
            },
            { id: "use", title: "How to use", body: <p>Open the lid, hold the jar 2–3 cm below your nose and take three slow breaths. Close tightly after use to keep the herbs fresh.</p> },
            { id: "care", title: "Shipping & care", body: <p>Free shipping on every order. For external use only. Keep away from eyes and out of reach of small children.</p> },
          ].map((row) => (
            <div key={row.id} className="border-b border-ink/10">
              <button onClick={() => setOpen((o) => (o === row.id ? null : row.id))} className="flex w-full items-center justify-between py-5 text-left">
                <span className="text-base font-medium">{row.title}</span>
                <motion.span animate={{ rotate: open === row.id ? 45 : 0 }} className="text-xl">+</motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === row.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease }}
                    className="overflow-hidden text-sm leading-relaxed text-ink-soft"
                  >
                    <div className="pb-6">{row.body}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* packs */}
      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-10">
        <h2 className="font-display text-5xl md:text-7xl">Packs &amp; gifts</h2>
        <p className="mt-3 max-w-md text-ink-soft">Mix any scents. Every pack ships in recyclable paper.</p>
        <div ref={grid} className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {packs.map((p) => (
            <TiltCard key={p.id}>
              <BottleFan count={p.count} />
              <div className="mt-6 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  <p className="mt-1 text-[13px] text-ink-soft">{p.note}</p>
                </div>
                <p className="font-semibold">₹{p.price}</p>
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => add({ kind: "pack", id: p.id, name: p.name, price: p.price })}
                className="mt-5 w-full rounded-full border border-ink/20 py-3 text-sm transition-colors hover:bg-ink hover:text-mist"
              >
                Add to bag
              </motion.button>
            </TiltCard>
          ))}
        </div>
      </section>
    </>
  );
}

/** Card that tilts toward the pointer. */
/** the selected scent's photos: one large, with small ones underneath to switch */
function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 py-6">
      <div className="relative aspect-square w-[min(80%,62vh)] overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-40px_rgba(16,48,28,.55)]">
        <AnimatePresence mode="popLayout" initial={false}>
          {/* eslint-disable-next-line @next/next/no-img-element -- owner uploads, already resized */}
          <motion.img
            key={images[i]}
            src={images[i]}
            alt={`INHALE ${name}, photo ${i + 1} of ${images.length}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="absolute inset-0 size-full object-cover"
          />
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <div className="flex gap-2" role="group" aria-label={`${name} photos`}>
          {images.map((src, j) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(j)}
              aria-label={`Show photo ${j + 1}`}
              aria-pressed={j === i}
              className={`size-14 overflow-hidden rounded-xl bg-white transition-[box-shadow,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint ${
                j === i ? "ring-2 ring-ink ring-offset-2 ring-offset-mist" : "opacity-60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail of an owner upload */}
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TiltCard({ children }: { children: React.ReactNode }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 200, damping: 18 });
  return (
    <div className="pack no-blur-touch [perspective:1000px]">
      <motion.article
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        style={{ rotateX: rx, rotateY: ry }}
        className="group h-full rounded-[28px] bg-white/55 p-5 shadow-[0_20px_50px_-30px_rgba(16,48,28,.4)] backdrop-blur"
      >
        {children}
      </motion.article>
    </div>
  );
}
