"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "./CartProvider";

const SPRING = { type: "spring", stiffness: 460, damping: 36 } as const;

type Tab = { href: string; label: string; icon: React.ReactNode };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const tabs: Tab[] = [
  {
    href: "/",
    label: "Home",
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z" />
      </svg>
    ),
  },
  {
    href: "/shop",
    label: "Shop",
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <rect x="6.5" y="3.5" width="11" height="4" rx="1.5" />
        <path d="M7.5 7.5h9a1 1 0 0 1 1 1v10.5a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V8.5a1 1 0 0 1 1-1Z" />
        <path d="M12 11c-1.6 1.2-1.8 3.3 0 5 1.8-1.7 1.6-3.8 0-5Z" />
      </svg>
    ),
  },
  {
    href: "/stories",
    label: "Stories",
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <path d="M20 12a7.5 7.5 0 0 1-11 6.6L4.5 20l1.4-4.2A7.5 7.5 0 1 1 20 12Z" />
        <path d="M9 11h6M9 14h4" />
      </svg>
    ),
  },
  {
    href: "/about",
    label: "About",
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11v5" />
        <circle cx="12" cy="8" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
];

const bagIcon = (
  <svg viewBox="0 0 24 24" {...stroke}>
    <path d="M5.5 8h13l-1 11.5a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4Z" />
    <path d="M9 10V7a3 3 0 0 1 6 0v3" />
  </svg>
);

const matches = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/**
 * Phone and tablet navigation: a floating pill at the bottom of the screen, in thumb reach.
 * The active page sits inside a soft ring that slides between tabs; a thin bar under the
 * tabs fills as the page is scrolled. Hidden from large screens up, where the top bar has the links.
 */
export default function TabBar() {
  const path = usePathname();
  const { count, open } = useCart();
  const bar = useRef<HTMLSpanElement>(null);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => setPicked(null), [path]);

  useEffect(() => {
    let raf = 0;
    const paint = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [path]);

  if (path.startsWith("/admin")) return null;

  const active = picked ?? tabs.find((t) => matches(path, t.href))?.href ?? null;

  const item = (key: string, label: string, icon: React.ReactNode, on: boolean, badge?: React.ReactNode) => (
    <>
      <span className="relative grid size-11 place-items-center md:size-12">
        {on && (
          <motion.span
            layoutId="tab-ring"
            transition={SPRING}
            className="absolute inset-0 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(47,158,68,.55),0_8px_20px_-8px_rgba(47,158,68,.6)]"
          />
        )}
        <span className={`relative size-6 transition-[color,scale] duration-300 group-active:scale-90 ${on ? "text-mint" : "text-ink/75"}`}>{icon}</span>
        {badge}
      </span>
      <span className={`text-[11px] font-semibold leading-none tracking-wide transition-colors duration-300 md:text-xs ${on ? "text-mint" : "text-ink/70"}`}>{label}</span>
    </>
  );

  return (
    <>
      {/* keeps the last bit of every page clear of the bar */}
      <div aria-hidden className="h-[calc(6rem+env(safe-area-inset-bottom))] lg:hidden" />
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="relative w-full max-w-md overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/85 shadow-[0_18px_50px_-18px_rgba(16,48,28,.45)] backdrop-blur-xl md:max-w-xl">
          <ul className="grid grid-cols-5 px-1.5 pb-2.5 pt-2">
            {tabs.map((t) => {
              const on = active === t.href;
              return (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    onClick={() => setPicked(t.href)}
                    aria-current={matches(path, t.href) ? "page" : undefined}
                    className="group flex flex-col items-center gap-1 rounded-2xl py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-mint"
                  >
                    {item(t.href, t.label, t.icon, on)}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={open}
                aria-label={count > 0 ? `Your bag, ${count} ${count === 1 ? "item" : "items"}` : "Your bag, empty"}
                className="group flex w-full flex-col items-center gap-1 rounded-2xl py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-mint"
              >
                {item(
                  "bag",
                  "Bag",
                  bagIcon,
                  false,
                  <AnimatePresence>
                    {count > 0 && (
                      <motion.span
                        key={count}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute right-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-sun text-[10px] font-bold text-ink ring-2 ring-white"
                      >
                        {count}
                      </motion.span>
                    )}
                  </AnimatePresence>,
                )}
              </button>
            </li>
          </ul>
          {/* reading progress */}
          <span aria-hidden className="absolute inset-x-6 bottom-1.5 block h-[3px] overflow-hidden rounded-full bg-ink/[0.06]">
            <span ref={bar} className="block h-full origin-left scale-x-0 rounded-full bg-[linear-gradient(90deg,#2f9e44,#f5dc1c)]" />
          </span>
        </div>
      </nav>
    </>
  );
}
