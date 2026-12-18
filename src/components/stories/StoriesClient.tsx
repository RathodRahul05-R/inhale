"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Reveal } from "@/components/motion";
import ClientReels from "@/components/stories/ClientReels";
import Image from "next/image";
import { stories } from "@/lib/content";
import ChatTestimonials from "@/components/stories/ChatTestimonials";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const photos: Record<string, { src: string; alt: string; pos: string }> = {
  flight: { src: "/stories/flight.webp", alt: "A flight attendant breathing in from an INHALE jar in the galley", pos: "55% 35%" },
  exams: { src: "/stories/exams.webp", alt: "A student breathing in from an INHALE jar in the library", pos: "50% 35%" },
  trek: { src: "/stories/trek.webp", alt: "Two trekkers above the clouds at sunrise with an INHALE jar", pos: "45% 50%" },
  night: { src: "/stories/night.webp", alt: "A nurse breathing in from an INHALE jar at the station at 3 a.m.", pos: "45% 35%" },
};

export default function StoriesClient() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // stacked cards: each one shrinks back as the next slides over it
      const cards = gsap.utils.toArray<HTMLElement>(".story-card");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.fromTo(card, { scale: 1, filter: "brightness(1) blur(0px)" }, {
          scale: 0.9,
          filter: "brightness(0.9) blur(2px)",
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top 14%", scrub: true },
        });
      });

      // each photo opens out of a point and settles as its card slides up
      // sticky cards report their stuck position, so work out where each one sits in normal flow
      const all = gsap.utils.toArray<HTMLElement>(".story-card");
      const flowTop = (i: number) => {
        const section = all[0].parentElement!;
        let y = section.getBoundingClientRect().top + window.scrollY + parseFloat(getComputedStyle(section).paddingTop);
        for (let k = 0; k < i; k++) y += all[k].offsetHeight + parseFloat(getComputedStyle(all[k]).marginBottom);
        return y;
      };
      all.forEach((card, i) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: () => flowTop(i) - window.innerHeight * 0.95,
            end: () => flowTop(i) - window.innerHeight * 0.3,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(card.querySelector(".story-photo"), { clipPath: "circle(0% at 50% 50%)", rotate: -12 }, { clipPath: "circle(50% at 50% 50%)", rotate: 0, ease: "power2.out" }, 0)
          .fromTo(card.querySelector(".story-img"), { yPercent: 0, scale: 1.35 }, { scale: 1, ease: "power2.out" }, 0)
          .fromTo(card.querySelector(".story-ring"), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, ease: "power2.out" }, 0.1);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <ClientReels />

      <section className="mx-auto max-w-[1200px] px-4 pb-24 md:px-6">
        {stories.map((s, i) => (
          <article
            key={s.id}
            className="story-card no-blur-touch sticky top-[12vh] mb-[8vh] grid min-h-[72vh] origin-top items-center gap-10 overflow-hidden rounded-[40px] p-8 shadow-[0_40px_80px_-50px_rgba(16,48,28,.5)] md:grid-cols-[1.3fr_1fr] md:p-16"
            style={{ background: s.color }}
          >
            <div>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-ink/60">
                <span>0{i + 1}</span>
                <span className="h-px w-10 bg-ink/30" />
                <span>{s.tag}</span>
              </div>
              <h2 className="mt-6 font-display text-4xl leading-[1.02] md:text-6xl">{s.title}</h2>
              <p className="mt-8 max-w-xl font-display text-xl italic leading-snug text-ink-soft md:text-2xl">“{s.quote}”</p>
              <p className="mt-8 text-sm font-medium">{s.who}</p>
            </div>
            <div className="story-circle group/circle relative mx-auto aspect-square w-full max-w-[260px] md:max-w-[380px]">
              {/* slowly turning dashed ring around the photo */}
              <svg viewBox="0 0 100 100" className="story-ring spin-slow absolute -inset-[5%] size-[110%] text-ink/25" aria-hidden>
                <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth=".5" strokeDasharray="2 3" />
              </svg>
              <div className="absolute inset-0 rounded-full bg-white/50 transition-transform duration-700 ease-[var(--ease-soft)] group-hover/circle:scale-[1.04]" />
              <div className="story-photo absolute inset-[6%] overflow-hidden rounded-full shadow-[0_30px_60px_-30px_rgba(16,48,28,.6)] ring-4 ring-white/80">
                <div className="absolute inset-0 transition-[scale] duration-700 ease-[var(--ease-soft)] group-hover/circle:scale-[1.08]">
                  <Image
                    src={photos[s.id].src}
                    alt={photos[s.id].alt}
                    fill
                    sizes="(min-width:768px) 340px, 240px"
                    className="story-img object-cover"
                    style={{ objectPosition: photos[s.id].pos }}
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="reviews mx-auto max-w-[1300px] px-6 pb-36">
        <Reveal>
          <h2 className="font-display text-5xl md:text-7xl">Heard from the bag</h2>
        </Reveal>
        <ChatTestimonials />
        <Reveal className="mt-20 flex flex-col items-center gap-6 text-center">
          <p className="font-display text-4xl md:text-6xl">Your story starts with one breath.</p>
          <Link href="/shop" className="rounded-full bg-ink px-8 py-4 text-sm text-mist transition hover:bg-mint">
            Shop INHALE
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
