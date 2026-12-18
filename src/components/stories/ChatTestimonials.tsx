"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { reviews } from "@/lib/content";

const avatarTones = ["#2f9e44", "#1fa38f", "#b8c91e", "#4a7fc2", "#e0a43c", "#7a5a9e"];
const ease = [0.22, 1, 0.36, 1] as const;

// split each review into a short opener and the rest, which opens on hover
const split = (t: string) => {
  const m = t.match(/^(.+?[.!?])\s+(.*)$/);
  return m ? { lead: m[1], rest: m[2] } : { lead: t, rest: "" };
};

// two staggered columns, like a conversation
const columns = [
  reviews.filter((_, i) => i % 2 === 0),
  reviews.filter((_, i) => i % 2 === 1),
];

export default function ChatTestimonials() {
  return (
    <div className="relative mx-auto mt-14 max-w-[1000px]">
      <div className="grid gap-x-16 gap-y-8 md:grid-cols-2">
        {columns.map((col, c) => (
          <div key={c} className={`flex flex-col gap-8 md:gap-12 ${c === 1 ? "md:pt-0" : "md:pt-16"}`}>
            {col.map((r, k) => {
              const i = k * 2 + c;
              return <Bubble key={r.name} r={r} i={i} offset={k % 2 === 1} />;
            })}
          </div>
        ))}
      </div>
      {/* the last messages fade out, like the conversation keeps going */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -bottom-4 h-14 bg-gradient-to-t from-mist to-transparent" />
    </div>
  );
}

function Bubble({ r, i, offset }: { r: (typeof reviews)[number]; i: number; offset: boolean }) {
  const [open, setOpen] = useState(false);
  const { lead, rest } = split(r.text);
  const initials = r.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <motion.figure
      initial={{ opacity: 0, y: 24, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease, delay: (i % 3) * 0.12 }}
      className={`group/bubble flex items-start gap-3 ${offset ? "md:ml-14" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen((v) => !v)}
    >
      {/* avatar */}
      <div className="flex w-12 shrink-0 flex-col items-center gap-1 pt-2">
        <span
          className="grid size-11 place-items-center rounded-full border-2 border-white text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(16,48,28,.5)] transition-transform duration-500 ease-[var(--ease-soft)] group-hover/bubble:scale-110"
          style={{ background: avatarTones[i % avatarTones.length] }}
          aria-hidden
        >
          {initials}
        </span>
        <span className="text-[11px] leading-tight text-ink-soft">{r.name.split(" ")[0]}</span>
      </div>

      {/* bubble */}
      <div
        className="relative max-w-[380px] cursor-default rounded-[22px] rounded-tl-md bg-gradient-to-br from-mint to-leaf px-5 py-3.5 text-white shadow-[0_18px_40px_-18px_rgba(47,158,68,.7)] transition-[translate,box-shadow] duration-500 ease-[var(--ease-soft)] group-hover/bubble:-translate-y-1 group-hover/bubble:shadow-[0_26px_50px_-18px_rgba(47,158,68,.85)]"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {/* tail */}
        <span className="absolute -left-1.5 top-3 size-4 rotate-45 rounded-[3px] bg-mint" aria-hidden />
        <blockquote className="relative text-[15px] leading-snug">
          {lead}
          {rest && (
            <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-soft)] ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <span className="overflow-hidden">
                <span className="block pt-1">{rest}</span>
              </span>
            </span>
          )}
        </blockquote>
        <figcaption
          className={`relative grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-soft)] ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <span className="overflow-hidden">
            <span className="mt-2.5 flex items-center justify-between gap-4 border-t border-white/25 pt-2 text-xs">
              <span className="text-sun" aria-label={`${r.stars} out of 5 stars`}>
                {"★".repeat(r.stars)}
                <span className="text-white/30">{"★".repeat(5 - r.stars)}</span>
              </span>
              <span className="text-white/85">{r.name}, verified buyer</span>
            </span>
          </span>
        </figcaption>
        {/* a hint that there's more */}
        {!open && (
          <span className="relative mt-1 flex gap-1" aria-hidden>
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-1 animate-pulse rounded-full bg-white/70" style={{ animationDelay: `${d * 0.2}s` }} />
            ))}
          </span>
        )}
      </div>
    </motion.figure>
  );
}
