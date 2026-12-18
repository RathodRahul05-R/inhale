import Image from "next/image";

/**
 * Whole INHALE bottles standing on a soft pedestal. One bottle stands alone; packs fan out
 * behind the front bottle. Hovering the card (a `group`) spreads the fan, lifts the bottles
 * and brightens the glow; each bottle floats gently on its own rhythm.
 */
export default function BottleFan({ count = 1 }: { count?: number }) {
  // bottles spread evenly around the centre; the middle ones stand in front
  const order = Array.from({ length: count }, (_, i) => i - (count - 1) / 2);
  const width = [40, 34, 30, 26][count - 1] ?? 26;

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[22px] bg-gradient-to-b from-[#f3f8f3] to-[#e3efe6] [--s:0] group-hover:[--s:1]">
      {/* glow behind the bottles */}
      <div className="absolute left-1/2 top-[46%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,220,28,.38),rgba(76,184,46,.12)_55%,transparent_70%)] opacity-70 transition-[opacity,scale] duration-700 ease-[var(--ease-soft)] group-hover:scale-110 group-hover:opacity-100" />
      {/* pedestal shadow */}
      <div className="absolute bottom-[11%] left-1/2 h-[7%] w-[62%] -translate-x-1/2 rounded-[50%] bg-ink/20 blur-md transition-[width,opacity] duration-700 ease-[var(--ease-soft)] group-hover:w-[76%] group-hover:opacity-80" />

      {order.map((off, i) => {
        const depth = Math.abs(off) - (count % 2 ? 0 : 0.5); // 0 for the front bottle(s)
        return (
          <div
            key={i}
            className="absolute bottom-[13%] left-1/2 aspect-[253/473] transition-transform duration-700 ease-[var(--ease-soft)] motion-reduce:transition-none"
            style={{
              width: `${width}%`,
              zIndex: 10 - depth,
              transformOrigin: "50% 100%",
              transform: `translateX(-50%) translateX(calc(${off} * (54% + var(--s) * 8%))) translateY(calc(var(--s) * -5%)) rotate(calc(${off} * (4deg + var(--s) * 3deg))) scale(${1 - depth * 0.07})`,
            }}
          >
            <div className="bob size-full" style={{ animationDelay: `${-i * 0.9}s` }}>
              <Image
                src="/bottle.webp"
                alt={i === 0 ? `${count === 1 ? "One" : count} INHALE herbal inhaler bottle${count > 1 ? "s" : ""}` : ""}
                fill
                sizes="(min-width:1024px) 10vw, (min-width:640px) 18vw, 36vw"
                className="object-contain drop-shadow-[0_14px_16px_rgba(16,48,28,.28)]"
                style={{ filter: depth ? `brightness(${1 - depth * 0.08})` : undefined }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
