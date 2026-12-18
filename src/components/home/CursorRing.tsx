"use client";

import { useEffect, useRef } from "react";

/**
 * A round cursor for the home sequence: a dot that tracks the pointer exactly and a ring
 * that trails it. Over anything marked `data-cursor` the ring swells into a soft mint lens.
 * Mouse and trackpad only; touch screens and reduced motion keep the normal cursor.
 */
export default function CursorRing() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm || !ring.current || !dot.current) return;

    const r = ring.current;
    const d = dot.current;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let size = 36;
    let wanted = 36;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const over = (e.target as Element | null)?.closest?.("[data-cursor]");
      wanted = over ? 88 : 36;
      r.dataset.active = over ? "1" : "0";
      r.style.opacity = d.style.opacity = "1";
    };
    const onLeave = () => {
      r.style.opacity = d.style.opacity = "0";
    };
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.18;
      pos.y += (target.y - pos.y) * 0.18;
      size += (wanted - size) * 0.16;
      r.style.width = r.style.height = `${size}px`;
      r.style.translate = `${pos.x - size / 2}px ${pos.y - size / 2}px`;
      d.style.translate = `${target.x - 3}px ${target.y - 3}px`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[60] rounded-full border border-ink/40 opacity-0 transition-[opacity,background-color,border-color] duration-300 data-[active=1]:border-mint data-[active=1]:border-2 data-[active=1]:bg-sun/10"
      />
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[60] size-1.5 rounded-full bg-ink opacity-0 transition-opacity duration-300" />
    </>
  );
}
