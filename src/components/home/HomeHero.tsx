"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import AloeCluster from "./AloeCluster";
import CursorRing from "./CursorRing";
import { BenefitIcon } from "@/components/Icons";
import { homeBenefits, homeCards } from "@/lib/content";
import { initialJarState, type JarState } from "@/components/three/HomeScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HomeScene = dynamic(() => import("@/components/three/HomeScene"), { ssr: false });

/**
 * Pinned, scroll-scrubbed opening sequence, rebuilt beat for beat from the reference video:
 * 1. giant word, tall blades in front           2. blades sweep away with motion blur
 * 3. lid drops from above, jar rises from below, lid screws shut
 * 4. jar lifts, five botanical cards bloom      5. cards blur out, a hand reaches in,
 *    the jar lands on the palm in a teal circle, four benefits rise in a zigzag.
 */
export default function HomeHero() {
  const root = useRef<HTMLElement>(null);
  const jar = useRef<JarState>(initialJarState());

  useGSAP(
    () => {
      const s = jar.current;

      // page-load entrance
      gsap.from(".hero-letter", { yPercent: 110, duration: 1.4, stagger: 0.06, ease: "expo.out", delay: 0.1 });
      gsap.from(".blade-anim", {
        scaleY: 0.4,
        autoAlpha: 0,
        transformOrigin: "50% 100%",
        duration: 1.6,
        stagger: { each: 0.04, from: "center" },
        ease: "expo.out",
        delay: 0.3,
      });
      gsap.from(".scroll-hint", { autoAlpha: 0, y: 12, duration: 1, delay: 1.3 });

      const orbit = (el: Element) => {
        const d = (el as HTMLElement).dataset;
        const dx = ((parseFloat(d.x ?? "50") - 50) / 100) * window.innerWidth;
        const dy = ((parseFloat(d.y ?? "45") - 45) / 100) * window.innerHeight;
        const a = -0.95;
        return { x: dx * Math.cos(a) - dy * Math.sin(a) - dx, y: dx * Math.sin(a) + dy * Math.cos(a) - dy };
      };

      // hand floats with the jar (same sine the 3D scene uses) and rocks slightly
      const hand = root.current?.querySelector<HTMLElement>(".hand-float");
      const follow = () => {
        if (!hand) return;
        const px = s.bobPx ?? 0;
        hand.style.translate = `0 ${-px}px`;
        hand.style.rotate = `${px * 0.08}deg`;
      };
      gsap.ticker.add(follow);

      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const mobile = !!ctx.conditions?.mobile;
        Object.assign(s, initialJarState());

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1 },
        });

        tl.to(".scroll-hint", { autoAlpha: 0, duration: 0.3 }, 0)
          // blades sweep outward and upward with motion blur
          .to(
            ".blade-anim",
            {
              rotation: (_: number, el: Element) => Number((el as HTMLElement).dataset.dir) * 26,
              yPercent: -78,
              scale: 1.18,
              filter: "blur(14px)",
              autoAlpha: 0,
              transformOrigin: "50% 100%",
              duration: 1.4,
              stagger: { each: 0.025, from: "edges" },
              ease: "power2.in",
            },
            0.1,
          )
          .to(".hero-word", { opacity: 0.22, filter: "blur(5px)", scale: 0.97, duration: 1.1 }, 0.6)
          // lid drops from above, body rises from below, both large
          .to(s, { y: mobile ? 0.02 : -0.07, duration: 1.3, ease: "power3.out" }, 0.7)
          .to(s, { lid: 0.55, duration: 1.3, ease: "power3.out" }, 0.7)
          // lid screws shut
          .to(s, { lid: 0, lidTilt: 0, rotY: 0.35, duration: 0.7, ease: "power2.inOut" }, 2.0)
          // settle in the centre
          .to(s, { scale: mobile ? 0.6 : 0.72, y: mobile ? 0.08 : 0.01, rotX: 0.22, rotY: 0, duration: 0.9, ease: "power2.inOut" }, 2.7)
          // lift and shrink while cards bloom
          .to(s, { scale: mobile ? 0.5 : 0.64, y: mobile ? 0.2 : 0.1, rotX: 0.2, duration: 0.8, ease: "power2.inOut" }, 3.6)
          .fromTo(
            ".bot-card",
            {
              autoAlpha: 0,
              x: (_: number, el: Element) => (mobile ? 0 : orbit(el).x),
              y: (_: number, el: Element) => (mobile ? 40 : orbit(el).y),
              scale: 0.6,
              filter: "blur(14px)",
            },
            { autoAlpha: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: 1, stagger: 0.14, ease: "power3.out" },
            3.6,
          )
          .fromTo(".bot-icon", { rotation: -160 }, { rotation: 0, duration: 1, stagger: 0.14, ease: "power3.out" }, 3.6)
          .to(s, { rotY: 0.14, duration: 1.4 }, 4.4)
          // clear the stage
          .to(".bot-card", { autoAlpha: 0, y: "-=140", filter: "blur(12px)", duration: 0.7, stagger: 0.04, ease: "power2.in" }, 5.6)
          .to(".hero-word", { opacity: 0, duration: 0.6 }, 5.6)
          // circle + hand arrive, jar lands on the palm
          .fromTo(".teal-circle", { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1, ease: "power2.out" }, 5.9)
          .fromTo(
            ".hand",
            { xPercent: 45, autoAlpha: 0, filter: "blur(10px)" },
            { xPercent: 0, autoAlpha: 1, filter: "blur(0px)", duration: 1, ease: "power3.out" },
            6.0,
          )
          .to(
            s,
            { x: mobile ? 0 : 0.2, y: mobile ? 0.21 : -0.03, scale: mobile ? 0.36 : 0.38, rotX: 0.16, rotY: -0.12, duration: 1.2, ease: "power2.inOut" },
            5.8,
          )
          // benefits rise from below out of a blur
          .fromTo(
            ".benefit",
            { autoAlpha: 0, y: 70, filter: "blur(14px)" },
            { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.2, ease: "power2.out" },
            6.4,
          )
          .fromTo(
            ".benefit-mark",
            { backgroundSize: "0% 100%" },
            { backgroundSize: "100% 100%", duration: 0.5, stagger: 0.2, ease: "power2.out" },
            6.7,
          )
          .to({}, { duration: 1 });
      });

      return () => gsap.ticker.remove(follow);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[720vh]">
      <CursorRing />
      <div className="grain sticky top-0 h-svh overflow-hidden bg-[#d4e9f4]">
        {/* 1. giant word */}
        <div className="hero-word absolute inset-0 grid place-items-center">
          <h1 className="flex overflow-hidden pb-[2vw] font-display text-[clamp(3.6rem,22vw,26rem)] leading-[0.85] tracking-[-0.02em] text-ink">
            {"INHALE".split("").map((ch, i) => (
              <span key={i} className="hero-letter inline-block">
                {ch}
              </span>
            ))}
          </h1>
        </div>

        {/* 5. teal circle + hand, behind the jar */}
        <div className="teal-circle invisible absolute left-1/2 top-[30%] aspect-square w-[78vw] -translate-x-1/2 -translate-y-1/2 md:left-[70%] md:top-1/2 md:h-[58vh] md:w-auto">
          <div className="absolute inset-0 rounded-full bg-[#b9ddd6]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="hand-float absolute inset-0 origin-[85%_60%]">
            <img
              src="/hand.png"
              alt="An open hand holding the INHALE jar"
              className="hand absolute left-[-7%] top-[51%] w-[125%] max-w-none [mask-image:linear-gradient(to_right,black_80%,transparent_100%)]"
            />
          </div>
        </div>

        {/* 3D jar */}
        <div className="pointer-events-none absolute inset-0">
          <HomeScene state={jar} />
        </div>

        {/* 2. blades in front of the word */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50svh] md:h-[84svh]">
          <AloeCluster className="h-full w-full" />
        </div>

        <div className="scroll-hint absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-white">
          Scroll to breathe
          <span className="block h-8 w-px animate-pulse bg-white/70" />
        </div>

        {/* 4. five botanical cards */}
        <div className="pointer-events-none absolute inset-x-4 bottom-8 grid grid-cols-3 gap-x-2 gap-y-6 md:inset-0 md:block">
          {homeCards.map((b, i) => (
            <article
              key={b.key}
              data-x={b.x}
              data-y={b.y}
              style={{ "--x": b.x, "--y": b.y } as React.CSSProperties}
              data-cursor
              tabIndex={0}
              className="bot-card group pointer-events-auto invisible flex flex-col items-center text-center outline-none md:absolute md:left-[var(--x)] md:top-[var(--y)] md:w-60 md:-translate-x-1/2"
            >
              <div className="bob relative" style={{ animationDelay: `${i * -0.7}s` }}>
                <div className="relative transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.2] group-focus-visible:scale-[1.2]">
                  <span aria-hidden className="absolute -inset-5 rounded-full bg-mint/30 opacity-0 blur-2xl transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100" />
                  <span aria-hidden className="ring-pulse absolute inset-0 rounded-full border-2 border-white/80" style={{ animationDelay: `${i * -0.55}s` }} />
                  {/* always-turning green and yellow ring; the dashed orbit joins it on hover */}
                  <span aria-hidden className="absolute -inset-1.5 rounded-full opacity-80 transition-opacity duration-500 group-hover:opacity-100">
                    <span className="spin-slow block size-full rounded-full bg-[conic-gradient(from_0deg,#2f9e44,#f5dc1c_30%,transparent_45%,transparent_70%,#2f9e44)] [mask:radial-gradient(farthest-side,transparent_calc(100%-3px),black_calc(100%-2px))]" style={{ animationDelay: `${i * -2.8}s` }} />
                  </span>
                  <span aria-hidden className="absolute -inset-4 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <span className="spin-slow block size-full rounded-full border-2 border-dashed border-mint/70 [animation-direction:reverse]" />
                  </span>
                  <div className="bot-icon relative size-20 overflow-hidden rounded-full border-4 border-white shadow-[0_0_0_6px_rgba(255,255,255,.35),0_18px_40px_-14px_rgba(16,48,28,.45)] transition-[border-color,box-shadow] duration-500 group-hover:border-sun group-hover:shadow-[0_0_0_8px_rgba(245,220,28,.35),0_28px_60px_-16px_rgba(16,48,28,.55)] md:size-32">
                    <span className="block size-full transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.18]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.photo} alt={b.name} draggable={false} className="ken size-full object-cover" style={{ animationDelay: `${i * -1.6}s` }} />
                    </span>
                  </div>
                </div>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-ink transition-[color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-1.5 group-hover:text-mint md:mt-4 md:text-lg">{b.name}</h3>
              <p className="mt-1 hidden text-sm text-ink-soft transition-[translate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-1.5 group-hover:text-ink md:block">{b.text}</p>
            </article>
          ))}
        </div>

        {/* 5. zigzag benefit rows */}
        <ul className="pointer-events-none absolute inset-x-5 bottom-20 space-y-4 md:inset-x-auto md:bottom-auto md:left-[13%] md:top-1/2 md:w-[30rem] md:-translate-y-1/2 md:space-y-10">
          {homeBenefits.map((b, i) => {
            const media =
              b.media === "icon" ? (
                <span className="bob relative shrink-0 transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.22]" style={{ animationDelay: `${i * -0.9}s` }}>
                  <span aria-hidden className="absolute -inset-4 rounded-full bg-mint/30 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                  <span aria-hidden className="ring-pulse absolute inset-0 rounded-full border-2 border-white" style={{ animationDelay: `${i * -0.7}s` }} />
                  <span className="relative grid size-16 place-items-center rounded-full bg-white text-mint shadow-[0_0_0_8px_rgba(255,255,255,.45)] md:size-28">
                    <span className="herb-wiggle block" style={{ animationDelay: `${i * -0.6}s` }}>
                      <BenefitIcon name={b.key} className="size-6 md:size-8" />
                    </span>
                  </span>
                </span>
              ) : (
                <span className="bob relative shrink-0 transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.3]" style={{ animationDelay: `${i * -0.9}s` }}>
                  <span aria-hidden className="absolute -inset-4 rounded-full bg-mint/30 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                  <span aria-hidden className="ring-pulse absolute inset-0 rounded-full border-2 border-white" style={{ animationDelay: `${i * -0.7}s` }} />
                  {/* always-turning leaf-green arc; brightens on hover */}
                  <span aria-hidden className="absolute -inset-1.5 rounded-full opacity-70 transition-opacity duration-500 group-hover:opacity-100">
                    <span className="spin-slow block size-full rounded-full bg-[conic-gradient(from_0deg,#2f9e44,#f5dc1c_30%,transparent_45%,transparent_70%,#2f9e44)] [mask:radial-gradient(farthest-side,transparent_calc(100%-3px),black_calc(100%-2px))]" />
                  </span>
                  <span className="relative block size-16 overflow-hidden rounded-full shadow-md ring-4 ring-white/80 md:size-28">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.photo} alt={b.photoAlt ?? ""} className="ken size-full object-cover" style={{ animationDelay: `${i * -2}s` }} />
                  </span>
                </span>
              );
            return (
              <li key={b.key} data-cursor tabIndex={0} className="benefit group pointer-events-auto invisible flex items-center gap-4 outline-none md:ml-[var(--in)]" style={{ "--in": b.indent } as React.CSSProperties}>
                {b.side === "left" && media}
                <div className={`max-w-64 transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${b.side === "left" ? "group-hover:translate-x-2" : "group-hover:-translate-x-2"}`}>
                  <h3 className="text-base font-semibold text-ink md:text-lg">
                    <span className="benefit-mark box-decoration-clone rounded-sm bg-[linear-gradient(#f5dc1c,#f5dc1c)] bg-[length:100%_100%] bg-left bg-no-repeat px-1">
                      {b.title}
                    </span>
                  </h3>
                  <p className="hidden text-sm text-ink-soft md:block">{b.text}</p>
                </div>
                {b.side === "right" && media}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
