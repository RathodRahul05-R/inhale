"use client";

import { useState } from "react";
import { Card, CardHead, Segmented, inr, shortDate } from "./ui";

type Day = { day: string; amount: number; orders: number };
const ranges = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
] as const;
type Range = (typeof ranges)[number]["value"];

/** round the top of the axis up to a tidy number: 1, 2, 2.5 or 5 times a power of ten */
function niceMax(n: number) {
  if (n <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(n));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * p >= n)!;
  return step * p;
}

const short = (n: number) => (n >= 1000 ? `₹${(n / 1000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}k` : `₹${n}`);

export default function RevenueChart({ daily }: { daily: Day[] }) {
  const [range, setRange] = useState<Range>("30");
  const [hover, setHover] = useState<number | null>(null);

  const data = daily.slice(-Number(range));
  const total = data.reduce((n, d) => n + d.amount, 0);
  const orders = data.reduce((n, d) => n + d.orders, 0);
  const top = niceMax(Math.max(...data.map((d) => d.amount)));

  const h = hover !== null ? data[hover] : null;

  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * data.length);
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };

  return (
    <Card className="p-6">
      <CardHead
        title="Revenue"
        sub="Paid payments only"
        action={<Segmented label="Chart range" value={range} onChange={(v) => { setRange(v); setHover(null); }} options={[...ranges]} />}
      />

      <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-2">
        <div>
          <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">{inr(total)}</p>
          <p className="text-sm text-ink-soft">in the last {range} days</p>
        </div>
        <div>
          <p className="text-xl font-semibold tabular-nums text-ink">{orders}</p>
          <p className="text-sm text-ink-soft">{orders === 1 ? "order" : "orders"} placed</p>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        {/* y axis */}
        <div className="flex h-56 flex-col justify-between pb-0 text-right text-xs tabular-nums text-ink/40" aria-hidden>
          {[top, top * 0.75, top * 0.5, top * 0.25, 0].map((v) => (
            <span key={v} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
              {short(v)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="relative h-56 touch-none"
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={() => setHover(null)}
            role="img"
            aria-label={`Paid revenue over the last ${range} days: ${inr(total)} from ${orders} orders`}
          >
            {/* grid */}
            {[0, 25, 50, 75, 100].map((g) => (
              <span key={g} className={`absolute inset-x-0 border-t ${g === 100 ? "border-ink/15" : "border-dashed border-ink/[0.08]"}`} style={{ top: `${g}%` }} />
            ))}

            {/* one bar per day */}
            <div className="absolute inset-0 flex items-end" style={{ gap: data.length > 40 ? 2 : data.length > 10 ? 4 : 10 }}>
              {data.map((d, i) => (
                <div key={d.day} className="flex h-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-[4px] transition-colors duration-200 ${
                      d.amount ? (hover === i ? "bg-deep" : hover === null ? "bg-mint" : "bg-mint/45") : hover === i ? "bg-ink/25" : "bg-ink/[0.07]"
                    }`}
                    style={{ height: d.amount ? `${Math.max(2, (d.amount / top) * 100)}%` : 3 }}
                  />
                </div>
              ))}
            </div>

            {/* hover tooltip */}
            {h && hover !== null && (
              <div
                className="pointer-events-none absolute z-10 w-max rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-lg"
                style={{
                  left: `${((hover + 0.5) / data.length) * 100}%`,
                  bottom: `${Math.min(100, (h.amount / top) * 100)}%`,
                  transform: `translate(${hover / data.length > 0.7 ? "-100%" : hover / data.length < 0.3 ? "0" : "-50%"}, -10px)`,
                }}
              >
                <p className="text-white/60">{shortDate(h.day)}</p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums">{inr(h.amount)}</p>
                <p className="text-white/60">
                  {h.orders} {h.orders === 1 ? "order" : "orders"}
                </p>
              </div>
            )}
          </div>

          <div className="mt-2 flex justify-between text-xs text-ink/45">
            <span>{shortDate(data[0].day)}</span>
            <span>{shortDate(data[Math.floor(data.length / 2)].day)}</span>
            <span>Today</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
