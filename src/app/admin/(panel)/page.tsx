import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getDashboard } from "@/lib/admin/data";
import { Avatar, Badge, Card, CardHead, Icon, PageHead, StatCard } from "@/components/admin/ui";
import { inr, shortDate } from "@/lib/admin/format";
import SampleNotice from "@/components/admin/SampleNotice";
import RevenueChart from "@/components/admin/RevenueChart";
import ProductThumb from "@/components/admin/ProductThumb";
import Loading from "./loading";

export const metadata: Metadata = { title: "Dashboard" };

const statusMeta = [
  { key: "paid", label: "Paid", color: "#2f9e44" },
  { key: "pending", label: "Pending", color: "#e3c400" },
  { key: "refunded", label: "Refunded", color: "#4a7fc2" },
  { key: "failed", label: "Failed", color: "#c0392b" },
] as const;

export default function Dashboard() {
  // the owner's numbers are read per request, so they stream in behind a placeholder shaped like the page
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const d = await getDashboard();
  const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  return (
    <div className="space-y-6">
      <PageHead
        title="Welcome back"
        sub="Here's how INHALE is doing."
        action={
          <>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-2 rounded-xl border border-ink/12 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/30"
            >
              <Icon name="card" className="size-[18px]" />
              Payments
            </Link>
            <Link
              href="/admin/products?new=1"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_-8px_rgba(16,48,28,.7)] transition-colors hover:bg-deep"
            >
              <Icon name="plus" className="size-[18px]" />
              Add product
            </Link>
          </>
        }
      />

      {d.hasSamples && <SampleNotice />}

      {/* headline numbers */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard feature icon="rupee" label="Total revenue" value={inr(d.revenue)} sub={`${inr(d.revenue30)} in the last 30 days`} />
        <StatCard
          icon="bag"
          label="Total orders"
          value={String(d.orders)}
          tone="teal"
          sub={`${d.orders30} in 30 days · ${d.websiteOrders} from the website`}
        />
        <StatCard
          icon="clock"
          label="Pending payments"
          value={String(d.pendingCount)}
          tone="sun"
          sub={d.pendingCount ? `${inr(d.pending)} still to collect` : "Nothing waiting"}
        />
        <StatCard icon="users" label="Customers" value={String(d.customers)} tone="sky" sub={`${d.newCustomers30} new in the last 30 days`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <RevenueChart daily={d.daily} />
        <OrderStatus status={d.status} total={d.orders} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        {/* recent orders */}
        <Card className="overflow-hidden">
          <div className="p-6 pb-4">
            <CardHead
              title="Recent orders"
              sub="The latest six payments"
              action={
                <Link href="/admin/payments" className="inline-flex items-center gap-1 text-sm font-semibold text-mint hover:text-deep">
                  View all <Icon name="chevron" className="size-4" />
                </Link>
              }
            />
          </div>
          {d.recent.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-y border-ink/[0.06] bg-mist/50 text-xs text-ink-soft">
                  <tr>
                    <th className="px-6 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/[0.06]">
                  {d.recent.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-mist/40">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={p.customerName} size="size-9" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{p.customerName}</p>
                            <p className="text-xs text-ink-soft">{p.source === "website" ? "Website order" : p.method}</p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3.5 text-ink-soft">{p.items}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-ink-soft">{shortDate(p.date)}</td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-ink">{inr(p.amount)}</td>
                      <td className="px-6 py-3.5">
                        <Badge tone={p.status}>{p.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-6 pb-6 text-sm text-ink-soft">No orders yet. Website orders and payments you record show up here.</p>
          )}
        </Card>

        {/* stock */}
        <Card className="p-6">
          <CardHead
            title="Stock levels"
            sub={`${d.liveProducts} of ${plural(d.products, "product")} live on the shop`}
            action={
              <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-mint hover:text-deep">
                Manage <Icon name="chevron" className="size-4" />
              </Link>
            }
          />
          {d.stock.length ? (
            <ul className="mt-5 space-y-4">
              {d.stock.map((p) => {
                const tone = p.stock === 0 ? "bg-[#c0392b]" : p.stock <= 20 ? "bg-[#e0a43c]" : "bg-mint";
                return (
                  <li key={p.id} className="flex items-center gap-3">
                    <ProductThumb image={p.image} cap={p.cap} body={p.body} swatch={p.swatch} name={p.name} className="size-10 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate font-medium text-ink">
                          {p.name}
                          {!p.live && <span className="ml-1.5 text-xs font-normal text-ink-soft">(hidden)</span>}
                        </span>
                        <span className={`shrink-0 tabular-nums ${p.stock <= 20 ? "font-semibold text-[#8a5a00]" : "text-ink-soft"}`}>
                          {p.stock === 0 ? "Sold out" : `${p.stock} jars`}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
                        <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(p.stock ? 4 : 0, p.share * 100)}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">No products yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

/** a ring split by payment status, with the counts beside it */
function OrderStatus({ status, total }: { status: Record<(typeof statusMeta)[number]["key"], number>; total: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <Card className="p-6">
      <CardHead title="Orders by status" sub={`${total} ${total === 1 ? "order" : "orders"} in total`} />
      <div className="mt-6 flex items-center gap-6 xl:flex-col xl:items-stretch">
        <div className="relative mx-auto size-40 shrink-0">
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={statusMeta.map((s) => `${status[s.key]} ${s.label.toLowerCase()}`).join(", ")}>
            <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(16,48,28,.07)" strokeWidth="12" />
            {total > 0 &&
              statusMeta.map((s) => {
                const len = (status[s.key] / total) * c;
                const el = len > 0 && (
                  <circle key={s.key} cx="50" cy="50" r={r} fill="none" stroke={s.color} strokeWidth="12" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
                );
                offset += len;
                return el;
              })}
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-3xl font-semibold tabular-nums text-ink">{total ? Math.round((status.paid / total) * 100) : 0}%</p>
              <p className="text-xs text-ink-soft">paid</p>
            </div>
          </div>
        </div>
        <ul className="flex-1 space-y-2.5">
          {statusMeta.map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2.5 text-ink-soft">
                <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="font-semibold tabular-nums text-ink">{status[s.key]}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
