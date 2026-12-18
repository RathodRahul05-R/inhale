/**
 * A cluster of mint / herb sprigs drawn in SVG. It plays the role of the plant
 * that stands in front of the giant hero word, rooted at the bottom edge.
 */
type SprigProps = { x: number; h: number; rot: number; s?: number; delay?: number; tone?: number };

const sprigs: SprigProps[] = [
  { x: 330, h: 300, rot: -24, s: 0.9, tone: 1 },
  { x: 400, h: 420, rot: -12, s: 1.05, tone: 0 },
  { x: 455, h: 520, rot: -5, s: 1.2, tone: 2 },
  { x: 500, h: 470, rot: 2, s: 1.1, tone: 1 },
  { x: 545, h: 540, rot: 7, s: 1.2, tone: 0 },
  { x: 600, h: 400, rot: 15, s: 1.0, tone: 2 },
  { x: 665, h: 310, rot: 26, s: 0.9, tone: 1 },
  { x: 370, h: 210, rot: -40, s: 0.8, tone: 2 },
  { x: 630, h: 220, rot: 40, s: 0.8, tone: 0 },
];

const tones = [
  ["#7bd650", "#2b8a35"],
  ["#5fc23f", "#1e6e2c"],
  ["#93e06a", "#3a9a3a"],
];

function leafPath(L: number) {
  return `M0 0 C ${0.18 * L} ${-0.5 * L}, ${0.72 * L} ${-0.46 * L}, ${L} 0 C ${0.72 * L} ${0.46 * L}, ${0.18 * L} ${0.5 * L}, 0 0 Z`;
}

function Sprig({ x, h, rot, s = 1, delay = 0, tone = 0 }: SprigProps) {
  const nodes = Math.max(3, Math.round(h / 70));
  const leaves: { y: number; L: number; a: number }[] = [];
  for (let i = 1; i <= nodes; i++) {
    const t = i / (nodes + 0.6);
    const L = (1 - t * 0.55) * 62 * s;
    const lift = 18 + t * 30;
    leaves.push({ y: -h * t, L, a: -lift }, { y: -h * t, L, a: 180 + lift });
  }
  const grad = `sprig-${tone}`;
  return (
    <g transform={`translate(${x} 600) rotate(${rot})`}>
      <g className="sway sprig-grow" style={{ animationDelay: `${delay}s`, animationDuration: `${5 + (x % 3)}s` }}>
        <path d={`M0 0 Q ${rot * 0.6} ${-h / 2} 0 ${-h}`} stroke="#2a7a32" strokeWidth={3.2 * s} fill="none" />
        {leaves.map((l, i) => (
          <g key={i} transform={`translate(0 ${l.y}) rotate(${l.a})`}>
            <path d={leafPath(l.L)} fill={`url(#${grad})`} />
            <path d={`M2 0 L ${l.L * 0.85} 0`} stroke="#d9f5c4" strokeOpacity=".45" strokeWidth="1" />
          </g>
        ))}
        <g transform={`translate(0 ${-h})`}>
          <path d={leafPath(30 * s)} transform="rotate(-62)" fill={`url(#${grad})`} />
          <path d={leafPath(30 * s)} transform="rotate(-118)" fill={`url(#${grad})`} />
          <path d={leafPath(22 * s)} transform="rotate(-90)" fill={`url(#${grad})`} />
        </g>
      </g>
    </g>
  );
}

export default function HerbCluster({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden>
      <defs>
        {tones.map(([a, b], i) => (
          <linearGradient key={i} id={`sprig-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
      {sprigs.map((p, i) => (
        <Sprig key={i} {...p} delay={-i * 0.7} />
      ))}
    </svg>
  );
}
