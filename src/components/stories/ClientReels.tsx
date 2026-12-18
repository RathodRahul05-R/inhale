"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

/**
 * Client reels. Each reel has a poster now; add `video: "/reels/xyz.mp4"` when the real films arrive
 * and the player will use it. Durations are placeholders until then.
 */
type Reel = { poster: string; pos?: string; video?: string; tag: string; title: string; sub: string; length: string };

const reels: Reel[] = [
  { poster: "/moments/travel.webp", pos: "60% 40%", tag: "Cabin crew", title: "Fourteen hours", sub: "Ananya, Mumbai", length: "0:24" },
  { poster: "/moments/study.webp", pos: "50% 35%", tag: "Exam week", title: "Without the fog", sub: "Kittipong, Bangkok", length: "0:31" },
  { poster: "/moments/work.webp", pos: "50% 40%", tag: "Desk days", title: "The 4 p.m. reset", sub: "Riya, Hyderabad", length: "0:17" },
  { poster: "/inhale-product.jpg", pos: "50% 50%", tag: "Unboxing", title: "First breath", sub: "Arjun, Pune", length: "0:22" },
  { poster: "/moments/late-night.webp", pos: "40% 40%", tag: "Night shift", title: "3 a.m. on the ward", sub: "Sunita, Bengaluru", length: "0:27" },
  { poster: "/moments/gym.webp", pos: "50% 45%", tag: "Gym mode", title: "One more set", sub: "Kabir, Delhi", length: "0:18" },
  { poster: "/moments/social.webp", pos: "50% 40%", tag: "Weekend", title: "Passed around", sub: "Neha & friends, Goa", length: "0:19" },
  { poster: "/label.jpg", pos: "50% 30%", tag: "In the bag", title: "Pocket sized", sub: "Meera, Chennai", length: "0:33" },
  { poster: "/benefit-stress.jpg", pos: "50% 30%", tag: "Calm", title: "Three slow breaths", sub: "Farah, Kochi", length: "0:21" },
  { poster: "/benefit-nose.jpg", pos: "50% 35%", tag: "Clear head", title: "Monsoon mornings", sub: "Vikram, Mumbai", length: "0:26" },
];

const N = reels.length;
const SPEED = 1 / 2.6; // cards per second, like the reference
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function ClientReels() {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const pos = useRef(0); // which card sits in the centre, as a float
  const target = useRef<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  const [open, setOpen] = useState<number | null>(null);
  const drag = useRef<{ x: number; p: number; moved: boolean } | null>(null);

  useEffect(() => {
    playingRef.current = playing && open === null;
  }, [playing, open]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setPlaying(false);
    let raf = 0;
    let last = performance.now();

    const layout = () => {
      const el = stage.current;
      if (!el) return;
      const vw = el.clientWidth;
      const mobile = vw < 768;
      const W = mobile ? vw * 0.5 : Math.min(vw * 0.14, 290); // centre card width
      const gap = W * (mobile ? 0.06 : 0.105);
      const k = 0.115; // how fast cards shrink away from the centre
      const p = pos.current;

      cards.current.forEach((card, i) => {
        if (!card) return;
        let d = (((i - p) % N) + N) % N;
        if (d > N / 2) d -= N;
        const a = Math.abs(d);
        const s = Math.max(0.5, 1 - k * a);
        // centre offset = area under the shrinking widths, plus the gaps
        const aa = Math.min(a, 4.3);
        let x = W * (aa - (k * aa * aa) / 2) + gap * aa;
        if (a > 4.3) x += (a - 4.3) * (W * 0.5 + gap);
        x *= Math.sign(d);
        const rot = Math.sign(d) * -Math.min(4 + a * 3.2, 16) * Math.min(a, 1);
        const hidden = Math.abs(x) - (W * s) / 2 > vw / 2 + 40;

        card.style.visibility = hidden ? "hidden" : "visible";
        card.style.zIndex = String(100 - Math.round(a * 10));
        card.style.width = `${W}px`;
        card.style.fontSize = `${(W / 285) * 16}px`;
        card.style.transform = `translate(-50%, -50%) translateX(${x}px) perspective(${W * 5}px) rotateY(${rot}deg) scale(${s})`;

        const near = Math.max(0, 1 - a); // 1 at the centre, 0 one card away
        card.style.setProperty("--play", String(lerp(0.42, 1, near)));
        card.dataset.active = a < 0.5 ? "true" : "false";
        // progress bar fills while the card crosses the centre
        card.style.setProperty("--bar", a < 0.5 ? String(Math.min(1, Math.max(0, 0.5 - d))) : "0");
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag.current) {
        if (target.current !== null) {
          const diff = target.current - pos.current;
          pos.current += diff * Math.min(1, dt * 7);
          if (Math.abs(diff) < 0.002) {
            pos.current = target.current;
            target.current = null;
          }
        } else if (playingRef.current) {
          pos.current += SPEED * dt;
        }
      }
      layout();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const step = (dir: number) => {
    const base = target.current ?? pos.current;
    target.current = Math.round(base) + dir;
  };

  const goTo = (i: number) => {
    let d = (((i - pos.current) % N) + N) % N;
    if (d > N / 2) d -= N;
    if (Math.abs(d) < 0.5) return setOpen(i);
    target.current = Math.round(pos.current + d);
  };

  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, p: pos.current, moved: false };
    target.current = null;
  };
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g || !stage.current) return;
    const dx = e.clientX - g.x;
    if (Math.abs(dx) > 6) g.moved = true;
    const W = stage.current.clientWidth < 768 ? stage.current.clientWidth * 0.5 : Math.min(stage.current.clientWidth * 0.14, 290);
    pos.current = g.p - dx / (W * 1.05);
  };
  const onUp = () => {
    const g = drag.current;
    drag.current = null;
    if (g?.moved) target.current = Math.round(pos.current);
  };

  return (
    <section className="relative overflow-hidden pb-16 pt-28 md:pb-16 md:pt-24" aria-roledescription="carousel" aria-label="Client reels">
      {/* header */}
      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 px-6 md:flex-row md:items-end md:justify-between md:px-16">
        <div>
          <p className="flex items-center gap-4 text-xs uppercase tracking-[0.35em] text-ink-soft">
            <span className="h-px w-10 bg-mint" />
            Client reels
          </p>
          <h1 className="mt-4 text-5xl font-semibold leading-[0.95] tracking-tight text-ink md:text-7xl">
            What our clients{" "}
            <span className="bg-gradient-to-r from-leaf via-mint to-deep bg-clip-text text-transparent">say.</span>
          </h1>
          <Link
            href="/shop"
            className="group mt-6 inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-semibold text-white transition-colors duration-300 hover:bg-mint active:scale-[0.98]"
          >
            Buy now
            <span className="grid size-9 place-items-center rounded-full bg-sun text-ink transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-rotate-45">
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </div>
        <div className="flex flex-col gap-4 md:items-end md:gap-6">
          <p className="max-w-md text-sm leading-relaxed text-ink-soft md:text-right md:text-lg">
            Short films from the people who carry INHALE, on long flights, night shifts and exam mornings.
          </p>
          <div className="flex items-center gap-3">
            <RoundButton label="Previous reel" onClick={() => step(-1)}>
              <path d="M12.5 4.5 7 10l5.5 5.5" />
            </RoundButton>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? "Pause reels" : "Play reels"}
              className="grid size-11 place-items-center rounded-full bg-ink text-white transition-[background-color,scale] duration-300 hover:bg-deep active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:size-[4.25rem]"
            >
              {playing ? (
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                  <path d="M7 4v12M13 4v12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" className="ml-0.5 size-4" aria-hidden>
                  <path d="M6 4.5v11l9-5.5z" fill="currentColor" />
                </svg>
              )}
            </button>
            <RoundButton label="Next reel" onClick={() => step(1)}>
              <path d="M7.5 4.5 13 10l-5.5 5.5" />
            </RoundButton>
          </div>
        </div>
      </div>

      {/* rolling reels */}
      <div
        ref={stage}
        className="relative mt-8 h-[min(98vw,560px)] cursor-grab touch-pan-y select-none active:cursor-grabbing md:mt-6 md:h-[min(28.5vw,560px)]"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onPointerCancel={onUp}
      >
        {reels.map((r, i) => (
          <article
            key={r.title}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="group/reel absolute left-1/2 top-1/2 aspect-[285/505] overflow-hidden rounded-[22px] bg-ink shadow-[0_30px_50px_-25px_rgba(16,48,28,.55)] [will-change:transform]"
            aria-label={`${r.title}, ${r.sub}`}
          >
            <button
              type="button"
              className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-sun"
              aria-label={`Play ${r.title}`}
              onClick={() => !drag.current?.moved && goTo(i)}
            />
            <Image
              src={r.poster}
              alt=""
              fill
              sizes="(min-width:768px) 16vw, 50vw"
              draggable={false}
              className="ken object-cover transition-[filter] duration-500 group-data-[active=false]/reel:brightness-90"
              style={{ objectPosition: r.pos, animationDelay: `${-i * 1.3}s` }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25" />

            {/* top row */}
            <div className="pointer-events-none absolute inset-x-[6%] top-[4.5%] flex items-center justify-between">
              <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[0.62em] font-semibold tracking-wide text-white backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-sun transition-colors duration-300 group-data-[active=true]/reel:bg-[#ff3b3b]" />
                REEL {String(i + 1).padStart(2, "0")}
              </span>
              <span className="rounded-full bg-black/45 px-2 py-1 text-[0.62em] font-semibold tabular-nums text-white backdrop-blur-sm">{r.length}</span>
            </div>

            {/* play */}
            <span
              className="pointer-events-none absolute left-1/2 top-[44%] grid aspect-square w-[27%] place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-[background-color] duration-300 group-hover/reel:bg-white"
              style={{ transform: "translate(-50%, -50%) scale(var(--play, .42))" }}
            >
              <svg viewBox="0 0 20 20" className="ml-[6%] w-[30%]" aria-hidden>
                <path d="M5 3.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>

            {/* caption */}
            <div className="pointer-events-none absolute inset-x-[7%] bottom-[5%] text-white">
              <p className="text-[0.6em] font-semibold uppercase tracking-[0.22em] text-sun">{r.tag}</p>
              <p className="mt-1 text-[1.45em] font-semibold leading-[1.1]">{r.title}</p>
              <p className="mt-1 text-[0.78em] text-white/75">{r.sub}</p>
              <span className="mt-[9%] block h-[3px] overflow-hidden rounded-full bg-white/25">
                <span className="block h-full origin-left rounded-full bg-sun" style={{ transform: "scaleX(var(--bar, 0))" }} />
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* player */}
      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="fixed inset-0 z-[200] grid place-items-center bg-ink/80 p-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={reels[open].title}
          >
            <motion.div
              className="relative aspect-[9/16] h-[min(80svh,720px)] overflow-hidden rounded-[28px] bg-black shadow-2xl"
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              {reels[open].video ? (
                <video src={reels[open].video} poster={reels[open].poster} className="size-full object-cover" autoPlay controls playsInline />
              ) : (
                <>
                  <Image src={reels[open].poster} alt="" fill sizes="420px" className="ken object-cover" style={{ objectPosition: reels[open].pos }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
                  <div className="absolute inset-x-6 bottom-6 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sun">{reels[open].tag}</p>
                    <p className="mt-1 text-3xl font-semibold">{reels[open].title}</p>
                    <p className="mt-1 text-sm text-white/75">{reels[open].sub}</p>
                    <p className="mt-4 rounded-full bg-white/15 px-4 py-2 text-center text-sm backdrop-blur">The film for this reel is coming soon</p>
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label="Close reel"
                className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
              >
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-ink/15 bg-white text-ink transition-[background-color,border-color,scale] duration-300 hover:border-ink/40 hover:bg-mist active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:size-[4.25rem]"
    >
      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
