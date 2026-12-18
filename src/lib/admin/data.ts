/**
 * Data access for the admin pages. Each getter checks the owner session before reading,
 * and waits for a real request so nothing is frozen into the build.
 */
import { connection } from "next/server";
import { readStore } from "./store";
import { requireAdmin } from "./session";
import type { Customer, Payment } from "./types";

async function guarded() {
  await connection();
  await requireAdmin();
  return readStore();
}

export async function getProducts() {
  const s = await guarded();
  return [...s.products].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export type CustomerRow = Customer & { orders: number; spent: number; lastPayment: string | null };

export async function getCustomers(): Promise<CustomerRow[]> {
  const s = await guarded();
  return s.customers
    .map((c) => {
      const mine = s.payments.filter((p) => p.customerId === c.id);
      const paid = mine.filter((p) => p.status === "paid");
      return {
        ...c,
        orders: mine.length,
        spent: paid.reduce((n, p) => n + p.amount, 0),
        lastPayment: mine.map((p) => p.date).sort().at(-1) ?? null,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type PaymentRow = Payment & { customerName: string };

export async function getPayments(): Promise<{ payments: PaymentRow[]; customers: Pick<Customer, "id" | "name">[] }> {
  const s = await guarded();
  const names = new Map(s.customers.map((c) => [c.id, c.name]));
  return {
    payments: s.payments
      .map((p) => ({ ...p, customerName: names.get(p.customerId) ?? "Deleted customer" }))
      .sort((a, b) => b.date.localeCompare(a.date)),
    customers: s.customers.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function getDashboard() {
  const s = await guarded();
  const paid = s.payments.filter((p) => p.status === "paid");
  const since = Date.now() - 30 * 864e5;
  const names = new Map(s.customers.map((c) => [c.id, c.name]));
  const count = (status: Payment["status"]) => s.payments.filter((p) => p.status === status).length;
  const sum = (list: Payment[]) => list.reduce((n, p) => n + p.amount, 0);
  const pending = s.payments.filter((p) => p.status === "pending");
  const maxStock = Math.max(1, ...s.products.map((p) => p.stock));
  return {
    revenue: sum(paid),
    revenue30: sum(paid.filter((p) => Date.parse(p.date) >= since)),
    paidCount: paid.length,
    orders: s.payments.length,
    orders30: s.payments.filter((p) => Date.parse(p.date) >= since).length,
    websiteOrders: s.payments.filter((p) => p.source === "website").length,
    pending: sum(pending),
    pendingCount: pending.length,
    customers: s.customers.length,
    newCustomers30: s.customers.filter((c) => Date.parse(c.createdAt) >= since).length,
    products: s.products.length,
    liveProducts: s.products.filter((p) => p.status === "active").length,
    status: { paid: count("paid"), pending: count("pending"), failed: count("failed"), refunded: count("refunded") },
    stock: [...s.products]
      .sort((a, b) => a.stock - b.stock)
      .map((p) => ({ id: p.id, name: p.name, stock: p.stock, swatch: p.swatch, cap: p.cap, body: p.body, image: p.images?.[0] ?? null, live: p.status === "active", share: p.stock / maxStock })),
    recent: [...s.payments]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6)
      .map((p) => ({ ...p, customerName: names.get(p.customerId) ?? "Deleted customer" })),
    hasSamples: s.customers.some((c) => c.sample) || s.payments.some((p) => p.sample),
    // paid revenue and order count per day for the last 90 days; the chart slices 7 / 30 / 90
    daily: Array.from({ length: 90 }, (_, i) => {
      const day = new Date(Date.now() - (89 - i) * 864e5).toISOString().slice(0, 10);
      const onDay = s.payments.filter((p) => p.date.slice(0, 10) === day);
      return { day, amount: sum(onDay.filter((p) => p.status === "paid")), orders: onDay.length };
    }),
  };
}

export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;
