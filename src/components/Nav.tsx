"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "./CartProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About Us" },
  { href: "/stories", label: "Stories" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

const matches = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/**
 * A floating, fully rounded pill: page links on the left, INHALE in the middle, Order Now on the right.
 * The yellow highlight slides to a link the moment it is clicked; a soft pill follows the hover.
 */
export default function Nav() {
  const path = usePathname();
  const { count, open: openBag } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // once the new page has arrived, the route itself decides what is highlighted
  useEffect(() => {
    setPicked(null);
  }, [path]);

  const active = picked ?? links.find((l) => matches(path, l.href))?.href ?? null;

  const bag = (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-sun text-[10px] font-semibold text-ink ring-2 ring-white"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );

  // the admin panel has its own sidebar
  if (path.startsWith("/admin")) return null;

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
      className="fixed inset-x-3 top-3 z-50 md:inset-x-6 md:top-4"
    >
      <nav
        className={`relative mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-white/70 pl-2 pr-2 backdrop-blur-xl transition-[background-color,box-shadow] duration-500 md:h-16 md:pl-2.5 md:pr-2.5 ${
          scrolled ? "bg-white/80 shadow-[0_18px_50px_-20px_rgba(16,48,28,.35)]" : "bg-white/55 shadow-[0_10px_40px_-24px_rgba(16,48,28,.3)]"
        }`}
      >
        {/* page links */}
        <ul className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHovered(null)}>
          {links.map((l) => {
            const on = active === l.href;
            return (
              <li key={l.href} className="relative">
                <Link
                  href={l.href}
                  onClick={() => setPicked(l.href)}
                  onMouseEnter={() => setHovered(l.href)}
                  aria-current={matches(path, l.href) ? "page" : undefined}
                  className={`relative z-10 block rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-mint ${
                    on ? "text-ink" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
                {hovered === l.href && !on && (
                  <motion.span layoutId="nav-hover" transition={SPRING} className="absolute inset-0 rounded-full bg-ink/[0.06]" />
                )}
                {on && (
                  <motion.span
                    layoutId="nav-active"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-sun shadow-[0_6px_18px_-6px_rgba(245,220,28,.9)]"
                  />
                )}
              </li>
            );
          })}
        </ul>

        {/* brand */}
        <Link
          href="/"
          onClick={() => setPicked("/")}
          aria-label="INHALE home"
          className="group/brand flex items-center gap-2 pl-2 font-display text-lg tracking-[0.32em] md:gap-2.5 md:text-2xl lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:pl-0"
        >
          <Image
            src="/logo-cat.webp"
            alt=""
            width={64}
            height={49}
            priority
            className="h-8 w-auto transition-transform duration-500 ease-[var(--ease-soft)] group-hover/brand:-rotate-6 group-hover/brand:scale-110 md:h-10"
          />
          <span>INHALE</span>
        </Link>

        <div className="flex items-center gap-1.5 md:gap-2">
        {/* sign in */}
        <Link
          href="/login"
          aria-label="Log in"
          aria-current={path === "/login" ? "page" : undefined}
          className={`flex items-center gap-2 rounded-full px-2.5 py-2 text-sm font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-mint md:px-3.5 ${
            path === "/login" ? "bg-sun text-ink" : "text-ink/70 hover:bg-ink/[0.06] hover:text-ink"
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
          </svg>
          <span className="hidden lg:inline">Login</span>
        </Link>

        {/* order now */}
        <Link
          href="/shop"
          onClick={(e) => {
            // with something in the bag, this button opens the bag instead
            if (count > 0) {
              e.preventDefault();
              openBag();
            } else setPicked("/shop");
          }}
          aria-label={count > 0 ? `Your bag, ${count} ${count === 1 ? "item" : "items"}` : "Order now"}
          className="group relative flex items-center gap-2 rounded-full bg-ink py-2 pl-4 pr-2 text-sm font-semibold text-mist transition-[background-color,scale] duration-300 hover:bg-mint active:scale-[0.97] md:py-2.5 md:pl-5"
        >
          <span className="hidden sm:inline">{count > 0 ? "Your bag" : "Order Now"}</span>
          <span className="sm:hidden">{count > 0 ? "Bag" : "Order"}</span>
          <span className="grid size-7 place-items-center rounded-full bg-sun text-ink transition-transform duration-500 group-hover:rotate-[-45deg]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          {bag}
        </Link>
        </div>
      </nav>

    </motion.header>
  );
}
