import Image from "next/image";
import Link from "next/link";
import HomeHero from "@/components/home/HomeHero";
import MomentsCarousel from "@/components/home/MomentsCarousel";
import { Reveal, WordReveal } from "@/components/motion";
import PackPicker from "@/components/home/PackPicker";
import { botanicals, stories } from "@/lib/content";

// Stories on the home page, each with the photo that fits it.
const featured = [
  { id: "flight", photo: "/moments/travel.webp", pos: "60% 55%" },
  { id: "exams", photo: "/moments/study.webp", pos: "50% 45%" },
  { id: "night", photo: "/moments/late-night.webp", pos: "40% 45%" },
].map((f) => ({ ...f, story: stories.find((s) => s.id === f.id)! }));

export default function Home() {
  return (
    <>
      <HomeHero />

      {/* find your moment: curved auto-scrolling carousel */}
      <MomentsCarousel />

      {/* ritual statement */}
      <section className="mx-auto max-w-[1200px] px-6 py-36 md:py-52">
        <p className="mb-10 text-[11px] uppercase tracking-[0.3em] text-mint">The Ritual</p>
        <WordReveal
          className="font-display text-[clamp(2rem,5vw,4.6rem)] leading-[1.05]"
          text="Three slow breaths. More than ten Thai botanicals. One small green jar that fits in the palm of your hand."
        />
      </section>

      {/* pick your pack: pricing for 1 to 4 jars */}
      <PackPicker />

      {/* botanical marquee */}
      <section className="overflow-hidden border-y border-ink/10 bg-ink py-8 text-mist">
        <div className="marquee flex w-max gap-14 whitespace-nowrap font-display text-4xl md:text-6xl">
          {[...botanicals, ...botanicals, ...botanicals, ...botanicals].map((b, i) => (
            <span key={i} className="flex items-center gap-14">
              {b.name}
              <span className="text-sun not-italic">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* stories teaser */}
      <section className="mx-auto max-w-[1300px] px-6 py-36">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <h2 className="font-display text-5xl md:text-7xl">Breathing stories</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link href="/stories" className="text-sm underline underline-offset-4 hover:text-mint">
              Read all stories
            </Link>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {featured.map(({ story: s, photo, pos }, i) => {
            const [lead, ...rest] = s.quote.split(". ");
            const first = s.who.split(/[ ,&]/)[0];
            return (
              <Reveal key={s.id} delay={i * 0.12} as="article">
                <Link
                  href="/stories"
                  data-cursor
                  className="group flex h-full flex-col rounded-[28px] p-3 outline-none transition-[translate,box-shadow] duration-500 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-34px_rgba(16,48,28,.45)] focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-mist motion-reduce:hover:translate-y-0"
                  style={{ background: s.color }}
                >
                  <div className="relative aspect-[5/4] overflow-hidden rounded-[20px]">
                    <Image
                      src={photo}
                      alt=""
                      fill
                      sizes="(min-width:768px) 30vw, 90vw"
                      className="object-cover saturate-[.8] transition-[scale,filter] duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.06] group-hover:saturate-100 group-focus-visible:scale-[1.06] motion-reduce:group-hover:scale-100"
                      style={{ objectPosition: pos }}
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs text-ink backdrop-blur-sm">
                      {s.tag}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-5 pt-6">
                    <blockquote className="font-display text-2xl leading-snug text-ink">
                      “{lead.replace(/\.$/, "")}.
                      <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-[var(--ease-soft)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                        <span className="overflow-hidden text-lg text-ink-soft opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                          <span className="block pt-3">{rest.join(". ")}”</span>
                        </span>
                      </span>
                    </blockquote>
                    <div className="mt-auto flex flex-col items-start gap-3 pt-6 text-sm">
                      <span className="text-ink-soft">{s.who}</span>
                      <span className="relative shrink-0 font-medium text-ink">
                        Read {first}&rsquo;s story
                        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-ink transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-x-100" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
