"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CREDIT_LINK = `https://wa.me/919392472134?text=${encodeURIComponent(
  "Hi, I saw the INHALE website you designed and developed. Really nice work! I'd like to know more about your services.",
)}`;

const columns: { title: string; links: { label: string; href?: string }[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Original", href: "/shop" },
      { label: "Extra Cool", href: "/shop" },
      { label: "Lemongrass", href: "/shop" },
      { label: "Night Calm", href: "/shop" },
      { label: "Packs & gifts", href: "/shop" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/shop" },
      { label: "About us", href: "/about" },
      { label: "Stories", href: "/stories" },
    ],
  },
  {
    title: "Care",
    links: [{ label: "Free shipping on every order" }, { label: "For external use only" }, { label: "Keep away from eyes" }],
  },
  {
    title: "Contact",
    links: [{ label: "hello@inhale.example", href: "mailto:hello@inhale.example" }, { label: "Write to us any day" }],
  },
];

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="relative overflow-hidden bg-[#f6f8f3] text-ink">
      <div className="mx-auto max-w-[1500px] px-6 pt-20 md:px-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          {/* brand */}
          <div>
            <Link href="/" className="group/logo inline-flex items-center gap-5" aria-label="INHALE home">
              <span className="relative grid size-24 place-items-center overflow-hidden rounded-full border border-ink/15 bg-white">
                <Image src="/logo-cat.webp" alt="" width={160} height={123} className="w-[82%] object-contain transition-transform duration-500 ease-[var(--ease-soft)] group-hover/logo:-rotate-6 group-hover/logo:scale-110" />
              </span>
              <span className="font-display text-4xl">INHALE</span>
            </Link>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-ink-soft">
              A Thai herbal inhaler, blended from ten plants and sealed in a small green jar for every day.
            </p>
            <div className="mt-8 flex gap-3">
              <IconLink href="mailto:hello@inhale.example" label="Email us">
                <path d="M3 6.5h14v9H3z" />
                <path d="m3.5 7 6.5 5 6.5-5" />
              </IconLink>
              <IconLink href="/shop" label="Shop INHALE">
                <path d="M5 7h10l-1 9H6z" />
                <path d="M7.5 7a2.5 2.5 0 0 1 5 0" />
              </IconLink>
              <IconLink href="/stories" label="Read stories">
                <path d="M4 5h12v8H9l-4 3v-3H4z" />
              </IconLink>
            </div>
          </div>

          {/* link columns */}
          <nav className="grid grid-cols-2 gap-10 sm:grid-cols-4" aria-label="Footer">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-base font-semibold text-ink">{col.title}</p>
                <ul className="mt-6 space-y-4">
                  {col.links.map((l) => (
                    <li key={l.label} className="text-base text-ink-soft">
                      {l.href ? (
                        <Link href={l.href} className="relative transition-colors duration-300 after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-mint after:transition-transform after:duration-300 hover:text-ink hover:after:scale-x-100">
                          {l.label}
                        </Link>
                      ) : (
                        l.label
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* giant wordmark, fading at the foot */}
        <p
          aria-hidden
          className="pointer-events-none mt-6 select-none bg-gradient-to-b from-ink from-45% to-ink/25 bg-clip-text text-center font-display text-[min(22vw,21rem)] leading-[0.82] tracking-[-0.02em] text-transparent"
        >
          INHALE
        </p>

        <div className="flex flex-col gap-4 border-t border-ink/10 py-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 INHALE Herbal. All rights reserved.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-2 self-start transition-colors hover:text-ink sm:self-auto"
          >
            Back to the top
            <svg viewBox="0 0 20 20" className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden>
              <path d="M10 15V5m-4 4 4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* studio credit: opens WhatsApp with a short message ready to send */}
        <div className="flex justify-center pb-10 pt-2">
          <a
            href={CREDIT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Designed and developed by Autofy.ai. Message them on WhatsApp"
            className="group/credit relative inline-flex items-center gap-3 rounded-full border border-ink/10 bg-white/80 py-2 pl-5 pr-2 shadow-[0_14px_34px_-18px_rgba(16,48,28,.45)] backdrop-blur transition-[translate,box-shadow] duration-500 ease-[var(--ease-soft)] hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgba(16,48,28,.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span className="text-xs text-ink-soft sm:text-sm">Designed and developed by</span>
            <span className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-[#b5532a] px-3.5 py-1.5 text-sm font-semibold text-white sm:text-base">
              {/* light sweep on hover */}
              <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-white/30 opacity-0 transition-[translate,opacity] duration-700 ease-[var(--ease-soft)] group-hover/credit:translate-x-[300%] group-hover/credit:opacity-100" />
              <span className="relative">Autofy.ai</span>
              {/* WhatsApp mark slides in on hover */}
              <span className="relative grid w-0 place-items-center overflow-hidden transition-[width] duration-500 ease-[var(--ease-soft)] group-hover/credit:w-4">
                <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="currentColor" aria-hidden>
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
                </svg>
              </span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="grid size-12 place-items-center rounded-full border border-ink/12 bg-white text-ink shadow-[0_4px_14px_-8px_rgba(16,48,28,.3)] transition-[background-color,color,translate] duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-white"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </Link>
  );
}
