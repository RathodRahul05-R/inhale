"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Reveal } from "@/components/motion";
import { BenefitIcon, BotanicalIcon } from "@/components/Icons";
import MakingJar from "@/components/about/MakingJar";
import type { BotanicalKey } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ease = [0.22, 1, 0.36, 1] as const;

type Chapter = {
  n: string;
  title: string;
  text: string;
  icon: BotanicalKey;
  tags: string[];
  points: string[];
  photos: { src: string; alt: string }[];
  bg: string;
  cta?: { href: string; label: string };
};

const chapters: Chapter[] = [
  {
    n: "01",
    title: "A grandmother's pocket",
    text: "Every Thai home has one: a tiny herbal inhaler, ya dom, passed hand to hand on long bus rides and hot afternoons. Ours began there.",
    icon: "basil",
    tags: ["Ya dom", "Family ritual", "Thailand"],
    points: ["Carried on long bus rides", "Shared from hand to hand", "Three slow breaths, any time"],
    photos: [
      { src: "/benefit-stress.jpg", alt: "A woman taking a calm, slow breath" },
      { src: "/benefit-herbs.jpg", alt: "A bundle of fresh Thai herbs" },
      { src: "/herb-basil.jpg", alt: "Fresh holy basil leaves" },
    ],
    bg: "radial-gradient(120% 90% at 90% 110%, rgba(245,220,28,.28), transparent 55%), linear-gradient(135deg, #10301c 0%, #1d5e2c 100%)",
  },
  {
    n: "02",
    title: "The Bangkok market",
    text: "We spent a season among the herb stalls of Pak Khlong Talat, learning why plai is crushed fresh and why borneol must be used sparingly.",
    icon: "plai",
    tags: ["Pak Khlong Talat", "Plai", "Borneol"],
    points: ["Learned from the herb sellers", "Plai crushed fresh, never dried", "Borneol used sparingly"],
    photos: [
      { src: "/herb-turmeric.jpg", alt: "Fresh turmeric and ginger root" },
      { src: "/herb-clove.jpg", alt: "A bowl of whole cloves" },
      { src: "/herb-menthol.jpg", alt: "Clear menthol crystals" },
    ],
    bg: "radial-gradient(120% 90% at 90% 110%, rgba(245,220,28,.32), transparent 55%), linear-gradient(135deg, #1d5e2c 0%, #2f9e44 100%)",
  },
  {
    n: "03",
    title: "Ten herbs, one balance",
    text: "Peppermint to cool, eucalyptus to clear, lemongrass to lift, holy basil to calm. Forty blends later, one tasted like a deep breath.",
    icon: "peppermint",
    tags: ["Peppermint", "Eucalyptus", "Lemongrass", "Holy basil"],
    points: ["Forty blends tested", "Cool, clear, lift and calm", "One that felt like a deep breath"],
    photos: [
      { src: "/herb-peppermint.jpg", alt: "Fresh peppermint leaves" },
      { src: "/benefit-nose.jpg", alt: "A man breathing freely through a clear nose" },
      { src: "/benefit-headache.jpg", alt: "A woman easing a headache at her temples" },
    ],
    bg: "radial-gradient(120% 90% at 90% 110%, rgba(179,219,213,.35), transparent 55%), linear-gradient(135deg, #0f3b36 0%, #13907f 100%)",
  },
  {
    n: "04",
    title: "A jar worth keeping",
    text: "We swapped the throwaway tube for a refillable green jar with a cat who never stops smiling. Small enough for a pocket, happy enough for a desk.",
    icon: "lemongrass",
    tags: ["Refillable", "Pocket size", "Made to keep"],
    points: ["A refillable green jar", "Fits in any pocket or bag", "Happy enough for a desk"],
    photos: [
      { src: "/inhale-product.jpg", alt: "An INHALE jar on a warm stone with mint" },
      { src: "/label.jpg", alt: "The INHALE label with its smiling cat" },
      { src: "/moments/gym.webp", alt: "A woman at her desk with an INHALE jar" },
    ],
    bg: "radial-gradient(120% 90% at 90% 110%, rgba(245,220,28,.35), transparent 55%), linear-gradient(135deg, #10301c 0%, #3d7a24 100%)",
    cta: { href: "/shop", label: "Shop the jar" },
  },
];

const stats = [
  { n: 10, suffix: "+", label: "Thai botanicals in every jar" },
  { n: 0, suffix: "", label: "Synthetic fragrances or fillers" },
  { n: 100, suffix: "%", label: "Herbal, from the garden to the jar" },
];

export default function AboutClient() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // opening collage: photos and cards drift at different speeds as you scroll past
      const hero = { trigger: ".about-hero", start: "top top", end: "bottom top", scrub: true };
      gsap.to(".about-photo-a", { yPercent: -10, ease: "none", scrollTrigger: hero });
      gsap.to(".about-photo-b", { yPercent: 8, ease: "none", scrollTrigger: hero });
      gsap.to(".about-card-a", { yPercent: -45, ease: "none", scrollTrigger: hero });
      gsap.to(".about-card-b", { yPercent: 35, ease: "none", scrollTrigger: hero });

      // horizontal chapters
      const track = root.current!.querySelector<HTMLElement>(".chapters-track")!;
      // travel until the last chapter's right edge sits a small gutter inside the screen,
      // then hold on chapter 4 for a moment before the page moves on
      const distance = () => {
        const last = track.lastElementChild as HTMLElement;
        const gutter = Math.min(80, window.innerWidth * 0.06);
        return Math.max(0, last.offsetLeft + last.offsetWidth + gutter - document.documentElement.clientWidth);
      };
      gsap
        .timeline({ scrollTrigger: { trigger: ".chapters", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } })
        .to(track, { x: () => -distance(), ease: "none", duration: 1 })
        .to({}, { duration: 0.18 });
      gsap.utils.toArray<HTMLElement>(".chapter-icon").forEach((el) => {
        gsap.to(el, { rotate: 360, ease: "none", scrollTrigger: { trigger: ".chapters", start: "top top", end: "bottom bottom", scrub: true } });
      });

      // counters
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const to = Number(el.dataset.to);
        const o = { v: 0 };
        gsap.to(o, {
          v: to,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
          onUpdate: () => (el.textContent = Math.round(o.v).toString()),
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* opening: photo collage + who we are */}
      <section className="about-hero relative overflow-hidden px-6 pb-24 pt-32 md:px-10 md:pb-32 md:pt-36">
        <div className="pointer-events-none absolute -left-40 top-10 size-[38rem] rounded-full bg-teal/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-sun/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1300px] items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          {/* collage */}
          <div className="relative order-2 mx-auto aspect-[4/5] w-full max-w-[620px] sm:aspect-[10/9] lg:order-1">
            <motion.figure
              className="about-photo-a group absolute left-0 top-[12%] h-[62%] w-[47%] overflow-hidden rounded-3xl shadow-[0_40px_70px_-40px_rgba(16,48,28,.55)]"
              initial={{ clipPath: "inset(100% 0 0 0 round 24px)" }}
              animate={{ clipPath: "inset(0% 0 0 0 round 24px)" }}
              transition={{ duration: 1.2, ease, delay: 0.1 }}
            >
              <Image src="/inhale-product.jpg" alt="An INHALE jar on a warm stone with fresh mint leaves" fill priority sizes="(min-width:1024px) 22vw, 45vw" className="object-cover transition-[scale] duration-700 ease-[var(--ease-soft)] group-hover:scale-105" />
            </motion.figure>
            <motion.figure
              className="about-photo-b group absolute right-0 top-[30%] h-[70%] w-[48%] overflow-hidden rounded-3xl shadow-[0_40px_70px_-40px_rgba(16,48,28,.55)]"
              initial={{ clipPath: "inset(100% 0 0 0 round 24px)" }}
              animate={{ clipPath: "inset(0% 0 0 0 round 24px)" }}
              transition={{ duration: 1.2, ease, delay: 0.3 }}
            >
              <Image src="/moments/gym.webp" alt="A woman taking a slow breath at her desk, an INHALE jar beside her laptop" fill priority sizes="(min-width:1024px) 22vw, 45vw" className="object-cover object-[50%_55%] transition-[scale] duration-700 ease-[var(--ease-soft)] group-hover:scale-105" />
            </motion.figure>

            {/* floating fact cards */}
            <motion.div
              className="absolute right-[6%] top-0 z-10 w-[46%] max-w-[260px]"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.8 }}
            >
              <div className="about-card-a bob rounded-2xl border border-white/80 bg-white/85 p-3 shadow-[0_24px_50px_-28px_rgba(16,48,28,.45)] backdrop-blur md:p-5">
                <div className="flex -space-x-2">
                  {(["peppermint", "lemongrass", "basil", "plai"] as BotanicalKey[]).map((k) => (
                    <span key={k} className="grid size-7 place-items-center rounded-full border-2 border-white bg-mist md:size-8">
                      <BotanicalIcon name={k} className="size-4 md:size-5" />
                    </span>
                  ))}
                </div>
                <p className="mt-2.5 font-display text-lg leading-none text-ink md:mt-3 md:text-2xl">10+ Thai botanicals</p>
                <p className="mt-1 text-xs leading-snug text-ink-soft md:mt-1.5 md:text-sm">Blended by hand into every jar</p>
              </div>
            </motion.div>
            <motion.div
              className="absolute bottom-[2%] left-[6%] z-10 w-[44%] max-w-[250px]"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 1 }}
            >
              <div className="about-card-b bob rounded-2xl border border-white/80 bg-white/85 p-3 shadow-[0_24px_50px_-28px_rgba(16,48,28,.45)] backdrop-blur md:p-5" style={{ animationDelay: "-1.8s" }}>
                <p className="flex items-center gap-2 text-sm font-medium text-ink md:text-base">
                  <span className="grid size-8 place-items-center rounded-full bg-sun/50">
                    <BenefitIcon name="herbal" className="size-4 text-deep" />
                  </span>
                  100% herbal
                </p>
                <p className="mt-1.5 text-xs leading-snug text-ink-soft md:mt-2 md:text-sm">No synthetic fragrance, only plants</p>
              </div>
            </motion.div>
          </div>

          {/* words */}
          <div className="order-1 lg:order-2">
            <motion.p className="text-sm font-medium text-mint" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.2 }}>
              A bit about us
            </motion.p>
            <h1 className="mt-4 overflow-hidden pb-2 font-display text-6xl leading-[0.95] text-ink md:text-8xl">
              <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, ease, delay: 0.3 }}>
                About INHALE
              </motion.span>
            </h1>
            <motion.p
              className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft [text-wrap:pretty]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.5 }}
            >
              We believe calm should be simple and close at hand. INHALE carries a ritual Thai families have kept for
              generations: a small jar of herbs, opened for three slow breaths whenever the day gets loud. Peppermint,
              lemongrass, plai and holy basil, sealed in a green jar small enough for any pocket.
            </motion.p>
            <motion.ul
              className="mt-8 flex flex-wrap gap-x-8 gap-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.65 }}
            >
              <li className="flex items-center gap-3 text-ink">
                <span className="grid size-10 place-items-center rounded-full bg-mint/10">
                  <BenefitIcon name="herbal" className="size-5 text-mint" />
                </span>
                Plant based, no fillers
              </li>
              <li className="flex items-center gap-3 text-ink">
                <span className="grid size-10 place-items-center rounded-full bg-mint/10">
                  <BotanicalIcon name="basil" className="size-5" />
                </span>
                Inspired by Thai tradition
              </li>
            </motion.ul>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.8 }}>
              <Link
                href="/shop"
                className="group mt-10 inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-7 pr-2 font-semibold text-mist transition-colors duration-300 hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink active:scale-[0.98]"
              >
                Explore the shop
                <span className="grid size-11 place-items-center rounded-full bg-sun text-ink transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-rotate-45">
                  <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                    <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* horizontal chapters */}
      <section className="chapters relative h-[400vh] md:h-[520vh]">
        <div className="sticky top-0 flex h-svh items-center overflow-hidden">
          <div className="chapters-track flex gap-8 pl-6 pr-[10vw] md:pl-[8vw]">
            <div className="flex w-[80vw] shrink-0 flex-col justify-center md:w-[34vw]">
              <p className="text-[11px] uppercase tracking-[0.3em] text-mint">Our journey</p>
              <h2 className="mt-4 font-display text-6xl leading-none md:text-8xl">From market to pocket</h2>
              <p className="mt-6 text-ink-soft">Keep scrolling →</p>
            </div>
            {chapters.map((c) => (
              <article
                key={c.n}
                className="group/card relative flex h-[74svh] min-h-[560px] w-[86vw] shrink-0 flex-col overflow-hidden rounded-[36px] p-6 text-white shadow-[0_40px_80px_-40px_rgba(16,48,28,.6)] transition-shadow duration-500 hover:shadow-[0_50px_90px_-35px_rgba(16,48,28,.8)] md:w-[68vw] md:max-w-[1040px] md:p-12"
                style={{ background: c.bg }}
              >
                <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-white/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover/card:opacity-100" />
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm backdrop-blur">Chapter {c.n}</span>
                  <span className="text-lg font-medium tabular-nums text-white/70">({c.n})</span>
                </div>

                <div className="mt-6 grid flex-1 gap-6 md:mt-8 md:grid-cols-[1fr_1.1fr] md:gap-10">
                  <div className="flex flex-col">
                    <h3 className="font-display text-4xl leading-[1.02] md:text-6xl">{c.title}</h3>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 md:text-base">{c.text}</p>
                    <ul className="mt-6 hidden flex-wrap gap-2 md:flex">
                      {c.tags.map((t) => (
                        <li key={t} className="cursor-default rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-sm transition-[background-color,color,translate] duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-ink">{t}</li>
                      ))}
                    </ul>
                    <ul className="mt-5 space-y-1.5 border-t border-white/15 pt-4 md:mt-6 md:space-y-2 md:pt-5">
                      {c.points.map((pt) => (
                        <li key={pt}>
                          <ChapterPoint text={pt} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* photos along the bottom, with the chapter's herb badge turning as you scroll */}
                  <div className="relative mt-auto">
                    <span className="chapter-icon absolute -top-7 left-2 z-20 grid size-14 place-items-center rounded-full border-4 border-white/20 bg-white text-ink shadow-lg md:-top-10 md:size-20">
                      <BotanicalIcon name={c.icon} className="size-8 md:size-11" />
                    </span>
                    <div className="grid grid-cols-3 gap-2.5 md:gap-3">
                      {c.photos.map((ph, k) => (
                        <ChapterPhoto key={ph.src} src={ph.src} alt={ph.alt} tilt={(k - 1) * 3} lift={k === 1} />
                      ))}
                    </div>
                    {c.cta && (
                      <Link
                        href={c.cta.href}
                        className="group absolute -bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink shadow-xl transition-colors duration-300 hover:bg-sun"
                      >
                        {c.cta.label}
                        <svg viewBox="0 0 20 20" className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
                          <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* numbers */}
      <section className="mx-auto grid max-w-[1300px] gap-12 px-6 py-36 md:grid-cols-3">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.12} className="border-t border-ink/15 pt-8">
            <p className="font-display text-8xl leading-none md:text-9xl">
              <span className="count" data-to={s.n}>0</span>
              {s.suffix}
            </p>
            <p className="mt-4 text-ink-soft">{s.label}</p>
          </Reveal>
        ))}
      </section>

      <MakingJar />
    </div>
  );
}

/** A checklist line: click it and a tick draws itself inside the circle, with a soft ripple. */
function ChapterPoint({ text }: { text: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setOn((v) => !v)}
      className="group/pt flex w-full items-center gap-3 rounded-full py-1 pr-3 text-left text-sm transition-[translate] duration-300 ease-[var(--ease-soft)] hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-base"
    >
      <span
        className={`relative grid size-7 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,scale] duration-300 ease-[var(--ease-soft)] group-active/pt:scale-90 ${
          on ? "border-sun bg-sun text-ink" : "border-white/45 bg-white/10 text-white group-hover/pt:border-white group-hover/pt:bg-white/20"
        }`}
      >
        {on && <span key="ripple" className="tick-ripple absolute inset-0 rounded-full bg-sun/60" />}
        <svg viewBox="0 0 16 16" className="relative size-3.5" aria-hidden>
          <path
            d="M3 8.5l3 3 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="16"
            className="transition-[stroke-dashoffset] duration-500 ease-[var(--ease-soft)]"
            style={{ strokeDashoffset: on ? 0 : 16 }}
          />
        </svg>
      </span>
      <span className={`transition-colors duration-300 ${on ? "text-white" : "text-white/85 group-hover/pt:text-white"}`}>{text}</span>
    </button>
  );
}

/** A chapter photo: tilted at rest; on hover it straightens, lifts, zooms in and shows its caption. */
function ChapterPhoto({ src, alt, tilt, lift }: { src: string; alt: string; tilt: number; lift: boolean }) {
  return (
    <figure
      className="group/ph relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-white/30 shadow-[0_20px_40px_-20px_rgba(0,0,0,.6)] transition-[rotate,translate,scale,box-shadow,border-color] duration-500 ease-[var(--ease-soft)] [rotate:var(--r)] [translate:0_var(--y)] hover:z-10 hover:scale-[1.06] hover:border-white hover:shadow-[0_30px_50px_-20px_rgba(0,0,0,.7)] hover:[rotate:0deg] hover:[translate:0_-12px]"
      style={{ "--r": `${tilt}deg`, "--y": lift ? "-10px" : "0px" } as React.CSSProperties}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width:768px) 14vw, 28vw"
        className="object-cover transition-[scale] duration-700 ease-[var(--ease-soft)] group-hover/ph:scale-[1.18]"
      />
      <figcaption className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/75 to-transparent px-2.5 pb-2 pt-6 text-[11px] leading-tight text-white transition-transform duration-500 ease-[var(--ease-soft)] group-hover/ph:translate-y-0 md:text-xs">
        {alt}
      </figcaption>
    </figure>
  );
}
