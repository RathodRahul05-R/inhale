import type { BenefitKey, BotanicalKey } from "@/lib/content";

const leaf = "M0 0 C 6 -9, 20 -11, 30 0 C 20 11, 6 9, 0 0 Z";

/** Illustrated botanical glyphs, drawn in a 64×64 box. */
export function BotanicalIcon({ name, className = "" }: { name: BotanicalKey; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={`g-${name}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fd04a" />
          <stop offset="1" stopColor="#1f7a2e" />
        </linearGradient>
      </defs>
      {name === "peppermint" && (
        <g fill={`url(#g-${name})`}>
          <path d="M32 58 V20" stroke="#2c7a30" strokeWidth="2" />
          <path d={leaf} transform="translate(32 44) rotate(-35) scale(.9)" />
          <path d={leaf} transform="translate(32 44) rotate(-145) scale(.9)" />
          <path d={leaf} transform="translate(32 30) rotate(-40) scale(.75)" />
          <path d={leaf} transform="translate(32 30) rotate(-140) scale(.75)" />
          <path d={leaf} transform="translate(32 21) rotate(-75) scale(.55)" />
          <path d={leaf} transform="translate(32 21) rotate(-105) scale(.55)" />
        </g>
      )}
      {name === "eucalyptus" && (
        <g>
          <path d="M20 58 C 26 40, 36 26, 46 8" stroke="#55705b" strokeWidth="2" fill="none" />
          {[[24, 46], [30, 34], [37, 22], [44, 12]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x - 7} cy={y} r={6 - i * 0.6} fill="#8fb7a1" />
              <circle cx={x + 6} cy={y + 4} r={6 - i * 0.6} fill="#6f9e88" />
            </g>
          ))}
        </g>
      )}
      {name === "lemongrass" && (
        <g fill="none" strokeLinecap="round">
          <path d="M28 58 C 26 40, 20 26, 10 12" stroke="#8cc63f" strokeWidth="4" />
          <path d="M32 58 C 32 36, 34 22, 36 6" stroke="#5aa02c" strokeWidth="4" />
          <path d="M36 58 C 40 42, 46 30, 56 18" stroke="#a6d45a" strokeWidth="4" />
          <rect x="26" y="48" width="12" height="10" rx="3" fill="#e9e3b5" />
        </g>
      )}
      {name === "plai" && (
        <g>
          <path d="M14 40 C 12 30, 22 26, 28 30 C 32 22, 44 22, 46 30 C 54 30, 56 40, 50 44 C 46 52, 30 52, 24 48 C 16 50, 12 46, 14 40 Z" fill="#e8b56b" />
          <path d="M28 32 C 30 38, 36 40, 42 36" stroke="#c48a3e" strokeWidth="1.6" fill="none" />
          <path d={leaf} fill={`url(#g-${name})`} transform="translate(30 26) rotate(-80) scale(.7)" />
        </g>
      )}
      {name === "borneol" && (
        <g>
          <path d="M32 8 L46 26 L32 56 L18 26 Z" fill="#e6f4f8" stroke="#8cc3d1" strokeWidth="1.5" />
          <path d="M18 26 H46 M32 8 L28 26 L32 56 L36 26 Z" stroke="#8cc3d1" strokeWidth="1.2" fill="#cde9f1" />
          <circle cx="48" cy="12" r="2" fill="#8cc3d1" />
          <circle cx="14" cy="46" r="1.6" fill="#8cc3d1" />
        </g>
      )}
      {name === "basil" && (
        <g fill={`url(#g-${name})`}>
          <path d="M32 58 V24" stroke="#5b3d6e" strokeWidth="2" />
          <path d={leaf} transform="translate(32 46) rotate(-25)" />
          <path d={leaf} transform="translate(32 46) rotate(-155)" />
          <path d={leaf} transform="translate(32 34) rotate(-30) scale(.8)" />
          <path d={leaf} transform="translate(32 34) rotate(-150) scale(.8)" />
          <path d="M28 24 Q32 8 36 24 Z" fill="#8a5aa8" />
        </g>
      )}
    </svg>
  );
}

/** Line icons for the benefits row, matching the jar label. */
export function BenefitIcon({ name, className = "" }: { name: BenefitKey; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      {name === "stress" && (
        <g {...p}>
          <path d="M16 24 C 10 20, 10 13, 16 8 C 22 13, 22 20, 16 24 Z" />
          <path d="M16 24 C 10 24, 5 20, 4 14 C 9 14, 13 17, 16 24" />
          <path d="M16 24 C 22 24, 27 20, 28 14 C 23 14, 19 17, 16 24" />
        </g>
      )}
      {name === "nose" && (
        <g {...p}>
          <path d="M14 6 C 14 12, 10 16, 10 20 C 10 23, 13 24, 16 23 C 19 24, 22 23, 22 20" />
          <path d="M5 26 C 9 24, 12 28, 16 26 C 20 24, 23 28, 27 26" />
        </g>
      )}
      {name === "refresh" && <path {...p} d="M18 4 L8 18 H16 L14 28 L24 13 H16 Z" />}
      {name === "headache" && (
        <g {...p}>
          <path d="M9 26 V20 C 6 18, 5 14, 6 11 C 8 6, 13 4, 17 5 C 23 6, 26 11, 25 16 L27 20 H24 V24 H19 V27" />
          <path d="M13 12 C 15 10, 19 12, 17 15 C 16 17, 19 18, 20 16" />
        </g>
      )}
      {name === "herbal" && (
        <g {...p}>
          <path d="M8 24 C 8 12, 16 6, 26 6 C 26 16, 20 24, 8 24 Z" />
          <path d="M8 24 L18 14" />
        </g>
      )}
    </svg>
  );
}
