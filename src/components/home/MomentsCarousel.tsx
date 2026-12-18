"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Reveal } from "@/components/motion";

const moments = [
  { n: "01", title: "Work mode", sub: "Deadlines · long calls", img: "/moments/work.webp", pos: "50% 50%" },
  { n: "02", title: "Study mode", sub: "Late notes · exam week", img: "/moments/study.webp", pos: "50% 62%" },
  { n: "03", title: "Travel mode", sub: "Commutes · busy streets", img: "/moments/travel.webp", pos: "60% 55%" },
  { n: "04", title: "Gym mode", sub: "Warm up · cool down", img: "/moments/gym.webp", pos: "45% 58%" },
  { n: "05", title: "Late-night mode", sub: "Screens off · slow breaths", img: "/moments/late-night.webp", pos: "40% 45%" },
  { n: "06", title: "Social mode", sub: "Crowded rooms · fresh air", img: "/moments/social.webp", pos: "50% 55%" },
];

// The list is laid out twice so the ring never shows a gap, whatever the screen width.
const ring = [...moments, ...moments];

/**
 * "Find your moment": equal-size cards stand on the inside wall of a 3D cylinder. Cards further
 * round the curve come closer to the camera, and the cylinder turns on its own.
 * Drag (or swipe) to spin it; hovering slows it down.
 */
export default function MomentsCarousel() {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Measured from the reference: the row drifts right at ~4.6% of the screen width per second.
    const auto = () => (calm ? 0 : -0.03 * el.clientWidth); // arc px per second, measured from the reference
    let offset = 0;
    let velocity = auto();
    let hover = false;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let visible = true;
    let raf = 0;
    let prev = performance.now();

    const layout = () => {
      const vw = el.clientWidth;
      const mobile = vw < 768;
      // A real cylinder, fitted to the reference recording: every card is the same size and
      // stands on the inside wall; the camera sits between the axis and the near wall, so cards
      // further round the curve come closer and look larger, symmetric above and below.
      // Smaller cards on a wider cylinder: about five photos across the screen, and the camera
      // keeps the reference's depth ratio (camera distance = 1.84 x radius).
      const cardW = mobile ? vw * 0.36 : vw * 0.12;
      const gap = cardW * 0.14;
      const spacing = cardW + gap; // arc length between card centres
      const R = mobile ? vw * 0.5 : vw * 0.25; // cylinder radius
      const P = R * 1.84; // camera distance from the front card
      el.style.perspective = `${P}px`;
      el.style.height = `${cardW * 1.5 * (mobile ? 1.6 : 2)}px`; // fits the nearest cards, clipped evenly top and bottom
      const total = spacing * ring.length;
      const maxA = (100 * Math.PI) / 180;
      cards.current.forEach((card, k) => {
        if (!card) return;
        let p = (k * spacing - offset) % total;
        if (p < 0) p += total;
        p -= total / 2;
        const a = p / R; // angle round the cylinder
        const z = R * (1 - Math.cos(a));
        const far = Math.abs(a) > maxA || P - z < cardW * 0.6;
        card.style.visibility = far ? "hidden" : "visible";
        if (far) return;
        card.style.width = `${cardW}px`;
        card.style.transform = `translate(-50%, -50%) translateZ(${R}px) rotateY(${(-a * 180) / Math.PI}deg) translateZ(${-R}px)`;
        card.style.zIndex = String(Math.round(Math.abs(a) * 100));
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!dragging) {
        // hovering holds the cylinder still; any nudge glides to a stop
        const target = hover ? 0 : auto();
        velocity += (target - velocity) * Math.min(1, dt * 1.8); // throw settles back into the drift
        offset += velocity * dt;
      }
      if (visible) layout();
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      el.dataset.dragging = "1";
    };
    let hoverX: number | null = null;
    let hoverT = 0;
    const move = (e: PointerEvent) => {
      if (!dragging) {
        // Mouse hover: moving the pointer sideways pushes the cylinder the same way,
        // harder for faster moves; the push then eases back into the drift.
        if (e.pointerType !== "mouse") return;
        const now = performance.now();
        if (hoverX !== null && now - hoverT < 100) {
          const v = ((e.clientX - hoverX) / Math.max(1, now - hoverT)) * 1000;
          velocity = Math.max(-450, Math.min(450, velocity - v * 0.03));
        }
        hoverX = e.clientX;
        hoverT = now;
        return;
      }
      const now = performance.now();
      const dx = e.clientX - lastX;
      offset -= dx;
      velocity = (-dx / Math.max(1, now - lastT)) * 1000;
      lastX = e.clientX;
      lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      velocity = Math.max(-1200, Math.min(1200, velocity));
      if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.dataset.dragging = "0";
    };
    const enter = () => (hover = true);
    const leave = () => {
      hover = false;
      hoverX = null;
    };

    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    window.addEventListener("resize", layout);
    layout();
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", layout);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-white pb-8 pt-20 md:pb-12 md:pt-24" aria-labelledby="moments-title">
      <div className="mx-auto flex max-w-[1300px] flex-col gap-4 px-6 md:flex-row md:items-end md:justify-between">
        <Reveal>
          <h2 id="moments-title" className="font-display text-5xl leading-none text-ink md:text-7xl">
            Find your{" "}
            <span className="box-decoration-clone rounded-sm bg-sun px-2">moment</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-ink/60 transition-colors hover:text-ink"
          >
            Shop the jar
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </Reveal>
      </div>

      <div
        ref={stage}
        className="relative mt-6 h-[20rem] cursor-grab touch-pan-y select-none overflow-hidden data-[dragging=1]:cursor-grabbing md:h-[30rem]"
        role="region"
        aria-roledescription="carousel"
        aria-label="Moments to use INHALE. Move the mouse or swipe to browse."
      >
        {ring.map((m, k) => (
          <article
            key={`${m.n}-${k}`}
            ref={(node) => {
              cards.current[k] = node;
            }}
            aria-hidden={k >= moments.length}
            className="group absolute left-1/2 top-1/2 aspect-[2/3] overflow-hidden rounded-md bg-ink shadow-[0_30px_60px_-30px_rgba(16,48,28,.55)] will-change-transform"
          >
            <img
              src={m.img}
              alt={k < moments.length ? `${m.title}: INHALE in everyday life` : ""}
              draggable={false}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              style={{ objectPosition: m.pos }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,26,16,.88)_0%,rgba(10,26,16,.35)_38%,transparent_62%)]" />
            <div className="absolute inset-2 rounded-sm border border-sun/55" />
            <div className="absolute inset-x-4 bottom-4 text-white md:inset-x-4 md:bottom-5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-sun md:text-[10px]">✦ Moment {m.n}</p>
              <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-white/75 md:text-[10px]">{m.sub}</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <h3 className="font-display text-xl leading-none md:text-2xl">{m.title}</h3>
                <span className="font-display text-sm text-white/70 md:text-base">{m.n}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
