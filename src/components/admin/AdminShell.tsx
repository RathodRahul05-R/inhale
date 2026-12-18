"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { logout } from "@/lib/admin/actions";
import { Icon, type IconName } from "./ui";

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Dashboard", icon: "home" },
  { href: "/admin/products", label: "Products", icon: "box" },
  { href: "/admin/customers", label: "Customers", icon: "users" },
  { href: "/admin/payments", label: "Payments", icon: "card" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function AdminShell({ ownerEmail, children }: { ownerEmail: string; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [leaving, start] = useTransition();
  const isOn = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  const current = links.find((l) => isOn(l.href));
  const [today, setToday] = useState("");

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }));
  }, []);

  const sidebar = (
    <div className="flex h-full flex-col gap-8 px-4 py-6">
      <Link href="/admin" className="flex items-center gap-3 px-2">
        <span className="grid size-11 place-items-center rounded-xl bg-mist ring-1 ring-ink/[0.06]">
          <Image src="/logo-cat.webp" alt="" width={40} height={31} className="w-8" />
        </span>
        <span>
          <span className="block font-display text-xl leading-none tracking-[0.22em] text-ink">INHALE</span>
          <span className="mt-1 block text-xs font-medium text-ink-soft">Owner panel</span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1" aria-label="Admin">
        <p className="mb-1 px-3 text-xs font-semibold text-ink/40">Manage</p>
        {links.map((l) => {
          const on = isOn(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={on ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-mint ${
                on ? "text-white" : "text-ink-soft hover:bg-ink/[0.05] hover:text-ink"
              }`}
            >
              {on && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-xl bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <Icon name={l.icon} className={`relative size-5 ${on ? "text-sun" : ""}`} />
              <span className="relative">{l.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <Link
          href="/"
          target="_blank"
          className="group flex items-center gap-3 rounded-xl bg-sun/25 px-3.5 py-3 text-sm transition-colors hover:bg-sun/40"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-sun text-ink">
            <Icon name="external" className="size-4" />
          </span>
          <span>
            <span className="block font-semibold text-ink">View store</span>
            <span className="block text-xs text-ink-soft">Opens in a new tab</span>
          </span>
        </Link>

        <div className="flex items-center gap-3 rounded-xl border border-ink/[0.07] px-3 py-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-sun">IN</span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ink">Store owner</span>
            <span className="block truncate text-xs text-ink-soft">{ownerEmail}</span>
          </span>
          <button
            onClick={() => start(() => logout())}
            disabled={leaving}
            aria-label="Sign out"
            title="Sign out"
            className="grid size-9 place-items-center rounded-lg text-ink/45 transition-colors hover:bg-[#c0392b]/10 hover:text-[#a93226] focus-visible:outline-2 focus-visible:outline-mint disabled:opacity-50"
          >
            {leaving ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Icon name="logout" className="size-[18px]" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-[#f4f6f1] lg:pl-[264px]">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-[264px] border-r border-ink/[0.07] bg-white lg:block">{sidebar}</aside>

      {/* mobile sidebar */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[280px] bg-white shadow-2xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.4, ease }}
            >
              {sidebar}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-[#f4f6f1]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-5 md:px-8">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="grid size-10 place-items-center rounded-xl text-ink hover:bg-ink/5 lg:hidden"
          >
            <Icon name="menu" />
          </button>
          <p className="flex items-center gap-2 text-sm">
            <span className="hidden text-ink-soft sm:inline">Owner panel</span>
            <Icon name="chevron" className="hidden size-4 text-ink/30 sm:block" />
            <span className="font-semibold text-ink">{current?.label ?? "Admin"}</span>
          </p>
          <p className="ml-auto hidden items-center gap-2 text-sm text-ink-soft md:flex">
            <Icon name="calendar" className="size-4" />
            {today}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-5 py-8 md:px-8 md:py-10">{children}</main>
    </div>
  );
}
