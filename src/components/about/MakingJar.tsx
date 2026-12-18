"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const steps = [
  {
    title: "Harvest",
    text: "Herbs are picked by partner farms in Chiang Mai and Ratchaburi, then shade dried to keep their oils. The jar waits, empty and open.",
  },
  {
    title: "Crush & blend",
    text: "Roots and leaves are crushed by hand and blended in small batches of five hundred jars, then poured in and wrapped in the INHALE label.",
  },
  {
    title: "Rest",
    text: "The blend rests for seven days so camphor, menthol and borneol can settle into balance.",
  },
  {
    title: "Seal",
    text: "Each jar is capped, sealed and checked by hand before it leaves for you.",
  },
];

// herbs that float around the open jar, then fall in. x/y are fractions of the stage, from its centre.
const herbs = [
  { src: "/herb-peppermint.jpg", name: "Peppermint", x: -0.36, y: -0.2, s: 1 },
  { src: "/herb-basil.jpg", name: "Holy basil", x: 0.37, y: -0.08, s: 0.9 },
  { src: "/herb-turmeric.jpg", name: "Plai", x: -0.4, y: 0.2, s: 0.85 },
  { src: "/herb-clove.jpg", name: "Clove", x: 0.36, y: 0.27, s: 0.8 },
  { src: "/herb-menthol.jpg", name: "Menthol", x: -0.1, y: -0.42, s: 0.75 },
];

// where the jar's mouth sits, as a fraction of the stage height from its centre
const MOUTH_Y = -0.2;

export default function MakingJar() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const reduce = ctx.conditions?.reduce;
          const stage = root.current!.querySelector<HTMLElement>(".mk-stage")!;
          const W = () => stage.offsetWidth;
          const H = () => stage.offsetHeight;

          // starting poses
          gsap.set(".mk-cap", { yPercent: -22, xPercent: 30, rotate: 20 });
          gsap.set(".mk-label", { clipPath: "inset(0% 100% 0% 0%)" });
          gsap.set(".mk-fill", { scaleY: 0 });
          gsap.set(".mk-ring-arc", { strokeDashoffset: 1 });
          gsap.set(".mk-wisp", { opacity: 0, y: 20 });
          gsap.set(".mk-flash", { scale: 0.6, opacity: 0 });
          gsap.set(".mk-badge", { opacity: 0, y: 14, scale: 0.9 });
          gsap.set(".mk-crumb", { opacity: 0 });
          herbs.forEach((h, i) => {
            gsap.set(`.mk-herb-${i}`, { x: () => h.x * W() * 1.6, y: () => h.y * H() * 1.6, opacity: 0, scale: 0.4, rotate: -40 });
          });

          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: reduce ? true : 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => setActive(Math.min(3, Math.floor(self.progress * 4 * 0.999))),
            },
          });

          // 1 · harvest: the empty jar arrives, cap lifted off, fresh herbs drift in around it
          tl.fromTo(".mk-jar", { scale: 0.86, y: 30 }, { scale: 1, y: 0, duration: 0.6 }, 0);
          herbs.forEach((h, i) => {
            tl.to(`.mk-herb-${i}`, { x: () => h.x * W(), y: () => h.y * H(), opacity: 1, scale: h.s, rotate: 0, duration: 0.7, ease: "power3.out" }, 0.1 + i * 0.06);
          });
          tl.to(".mk-herb-float", { y: -10, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.2);

          // 2 · crush & blend: herbs spiral into the mouth and break into crumbs, the jar fills, then the label wraps on
          herbs.forEach((h, i) => {
            tl.to(
              `.mk-herb-${i}`,
              { x: 0, y: () => MOUTH_Y * H(), scale: 0.12, rotate: 300 + i * 40, opacity: 0, duration: 0.5, ease: "power2.in" },
              1 + i * 0.07,
            );
          });
          tl.to(".mk-crumb", { opacity: 1, duration: 0.1 }, 1.2)
            .fromTo(".mk-crumb", { y: (i) => -40 - i * 6 }, { y: (i) => 30 + (i % 4) * 10, rotate: (i) => (i % 2 ? 180 : -180), duration: 0.5, ease: "power1.in", stagger: 0.02 }, 1.2)
            .to(".mk-crumb", { opacity: 0, duration: 0.1 }, 1.75);
          tl.to(".mk-jar", { rotate: -5, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.15);
          tl.to(".mk-fill", { scaleY: 1, duration: 0.6, ease: "power1.inOut" }, 1.2);
          tl.to(".mk-label", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.out" }, 1.55);
          tl.fromTo(".mk-label", { scaleX: 0.92 }, { scaleX: 1, duration: 0.45, ease: "back.out(1.6)" }, 1.55);

          // 3 · rest: seven days pass on the ring, aroma rises, the jar breathes
          tl.to(".mk-ring", { opacity: 1, duration: 0.15 }, 2.02)
            .to(".mk-ring-arc", { strokeDashoffset: 0, duration: 0.8, ease: "none" }, 2.05)
            .to(".mk-wisp", { opacity: 0.9, y: -50, duration: 0.6, stagger: 0.1, ease: "sine.out" }, 2.1)
            .to(".mk-jar", { scale: 1.03, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.1)
            .to(".mk-glow", { opacity: 1, scale: 1.1, duration: 0.4 }, 2.1);
          const days = { d: 0 };
          tl.to(days, { d: 7, duration: 0.8, ease: "none", onUpdate: () => {
            const el = root.current?.querySelector(".mk-days");
            if (el) el.textContent = String(Math.max(1, Math.ceil(days.d)));
          } }, 2.05);

          // 4 · seal: the cap screws down, a flash, the finished jar turns to face you
          tl.to(".mk-wisp", { opacity: 0, duration: 0.2 }, 3)
            .to(".mk-ring", { opacity: 0, duration: 0.2 }, 3)
            .to(".mk-glow", { opacity: 0.5, scale: 1, duration: 0.3 }, 3)
            .to(".mk-cap", { xPercent: 0, yPercent: -8, rotate: 0, duration: 0.35, ease: "power2.out" }, 3.02)
            .to(".mk-cap", { yPercent: 0, duration: 0.25, ease: "power1.in" }, 3.37)
            .to(".mk-cap", { scaleX: 0.97, duration: 0.06, yoyo: true, repeat: 3, ease: "sine.inOut" }, 3.4)
            .to(".mk-flash", { scale: 1.5, opacity: 1, duration: 0.12, ease: "power2.out" }, 3.6)
            .to(".mk-flash", { opacity: 0, duration: 0.18 }, 3.72)
            .to(".mk-jar", { rotate: -6, scale: 1.04, duration: 0.3, ease: "back.out(1.4)" }, 3.62)
            .to(".mk-badge", { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "back.out(1.8)" }, 3.68)
            .to({}, { duration: 0.12 });

          // the jar rolls a little with how fast you scroll
          if (!reduce) {
            const tilt = gsap.quickTo(".mk-roll", "rotate", { duration: 0.6, ease: "power3.out" });
            const st = ScrollTrigger.create({
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              onUpdate: (self) => tilt(gsap.utils.clamp(-9, 9, self.getVelocity() / 180)),
            });
            const settle = () => tilt(0);
            ScrollTrigger.addEventListener("scrollEnd", settle);
            return () => {
              st.kill();
              ScrollTrigger.removeEventListener("scrollEnd", settle);
            };
          }
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="making relative h-[400vh] md:h-[520vh]" aria-label="How a jar is made">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-24 md:flex-row md:items-center md:pt-0">
        {/* soft backdrop */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute right-[8%] top-1/2 size-[60vmin] -translate-y-1/2 rounded-full bg-teal/50 blur-3xl" />
          <div className="absolute bottom-[10%] right-[30%] size-[30vmin] rounded-full bg-sun/25 blur-3xl" />
        </div>

        {/* text */}
        <div className="order-2 mx-auto w-full max-w-[1300px] px-6 md:order-1 md:w-1/2 md:pl-[8vw] md:pr-0">
          <h2 className="font-display text-4xl leading-none md:text-7xl">How a jar is made</h2>
          <ol className="mt-5 space-y-1 md:mt-10 md:space-y-2">
            {steps.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <li key={s.title} className="relative" aria-current={on ? "step" : undefined}>
                  <div className={`flex items-center gap-3 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-45"}`}>
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full border text-sm font-medium tabular-nums transition-colors duration-500 ${
                        on ? "border-ink bg-ink text-white" : done ? "border-mint bg-mint text-white" : "border-ink/25 text-ink"
                      }`}
                    >
                      {done ? (
                        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </span>
                    <h3 className="font-display text-2xl md:text-4xl">{s.title}</h3>
                  </div>
                  <div className={`grid pl-11 transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-soft)] ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <p className="overflow-hidden text-sm leading-relaxed text-ink-soft md:max-w-md md:text-base">
                      <span className="block pb-2 pt-1.5">{s.text}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          {/* progress */}
          <div className="mt-4 flex gap-1.5 md:mt-8 md:max-w-md" aria-hidden>
            {steps.map((s, i) => (
              <span key={s.title} className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10">
                <span
                  className="block h-full origin-left rounded-full bg-mint transition-transform duration-500 ease-[var(--ease-soft)]"
                  style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
                />
              </span>
            ))}
          </div>
        </div>

        {/* stage */}
        <div className="order-1 flex flex-1 items-center justify-center md:order-2 md:h-full md:w-1/2">
          <div className="mk-stage relative aspect-square h-[42svh] md:mt-16 md:h-[66svh]">
            <div className="mk-glow absolute inset-[18%] rounded-full bg-white/60 opacity-40 blur-2xl" />

            {/* seven-day ring */}
            <svg viewBox="0 0 100 100" className="mk-ring absolute inset-[6%] -rotate-90 opacity-0" aria-hidden>
              <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(16,48,28,.1)" strokeWidth="0.8" />
              <circle className="mk-ring-arc" cx="50" cy="50" r="47" fill="none" stroke="var(--color-mint)" strokeWidth="1.2" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
            </svg>
            <div className="mk-ring absolute left-0 top-[18%] z-30 rounded-2xl border border-white/80 bg-white/85 px-3 py-2 text-center opacity-0 shadow-lg backdrop-blur">
              <p className="font-display text-3xl leading-none text-ink">
                <span className="mk-days">1</span>
                <span className="text-base text-ink-soft">/7</span>
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">days resting</p>
            </div>

            {/* herbs */}
            {herbs.map((h, i) => (
              <div key={h.src} className={`mk-herb-${i} absolute left-1/2 top-1/2 z-30 -ml-[9%] -mt-[9%] w-[18%]`}>
                <div className="mk-herb-float">
                  <div className="relative aspect-square overflow-hidden rounded-full border-4 border-white shadow-[0_14px_30px_-12px_rgba(16,48,28,.5)]">
                    <Image src={h.src} alt="" fill sizes="12vw" className="object-cover" />
                  </div>
                  <p className="mt-1.5 text-center text-xs font-medium text-ink">{h.name}</p>
                </div>
              </div>
            ))}

            {/* the jar */}
            <div className="mk-roll absolute inset-0 grid place-items-center">
              <div className="mk-jar relative z-20 aspect-[264/476] h-[74%]">
                {/* crumbs falling in */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <span
                    key={i}
                    className="mk-crumb absolute top-[24%] z-30 size-[5%] rounded-sm"
                    style={{ left: `${30 + ((i * 37) % 40)}%`, background: ["#2f9e44", "#b8c91e", "#7a5a2b", "#4cb82e", "#e0b23c"][i % 5] }}
                  />
                ))}
                <Image src="/make/body.webp" alt="" fill sizes="20vw" className="object-contain" />
                {/* herb blend rising inside, seen through the jar */}
                <div
                  className="mk-fill absolute inset-x-0 bottom-[1%] top-[30%] origin-bottom opacity-70 mix-blend-multiply"
                  style={{
                    background: "linear-gradient(to top, #6b5a1e, #a0b52a 45%, #d8e37a)",
                    maskImage: "url(/make/body.webp)",
                    maskSize: "100% auto",
                    maskPosition: "bottom",
                    maskRepeat: "no-repeat",
                    WebkitMaskImage: "url(/make/body.webp)",
                    WebkitMaskSize: "100% auto",
                    WebkitMaskPosition: "bottom",
                    WebkitMaskRepeat: "no-repeat",
                  }}
                />
                <Image src="/make/label.webp" alt="" fill sizes="20vw" className="mk-label object-contain" />
                <Image src="/make/cap.webp" alt="" fill sizes="20vw" className="mk-cap z-10 object-contain" />
                <span className="mk-flash pointer-events-none absolute left-1/2 top-[13%] -ml-[45%] aspect-square w-[90%] rounded-full border-4 border-sun" />

                {/* aroma */}
                {[0, 1, 2].map((i) => (
                  <svg key={i} viewBox="0 0 20 60" className="mk-wisp absolute -top-[16%] w-[14%]" style={{ left: `${30 + i * 16}%` }} aria-hidden>
                    <path d="M10 58c-6-8 6-14 0-22s6-14 0-22S10 2 10 2" fill="none" stroke="var(--color-mint)" strokeWidth="2" strokeLinecap="round" opacity=".7" />
                  </svg>
                ))}
              </div>
              <div className="absolute bottom-[10%] h-[4%] w-[38%] rounded-[50%] bg-ink/20 blur-md" />
            </div>

            {/* sealed badge */}
            <div className="mk-badge absolute bottom-[12%] left-[6%] z-30 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white shadow-xl">
              <span className="grid size-5 place-items-center rounded-full bg-sun text-ink">
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Sealed and checked by hand
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
