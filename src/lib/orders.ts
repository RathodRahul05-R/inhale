"use server";

/**
 * Placing an order from the website checkout. Public: anyone can call it, so it trusts nothing
 * from the browser except what was picked. Prices, stock and totals are worked out here.
 * An order becomes a customer (found or created) plus a pending payment the owner sees in the admin panel.
 */
import { randomInt } from "crypto";
import { updateTag } from "next/cache";
import { packs, shippingFor } from "./content";
import { newId, timestamp, updateStore } from "./admin/store";
import { checkoutMethods } from "./checkout";

export type OrderLine = { kind: "jar" | "pack"; id: string; qty: number };
export type OrderInput = {
  lines: OrderLine[];
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  method: string;
  note: string;
  /** a hidden field people never fill in; bots do */
  website?: string;
};

export type OrderResult =
  | {
      ok: true;
      order: { number: string; name: string; phone: string; method: string; address: string; lines: { name: string; qty: number; price: number }[]; subtotal: number; shipping: number; total: number };
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };


const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function indianMobile(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}
const lastTen = (v: string) => v.replace(/\D/g, "").slice(-10);

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  if (input.website) return { ok: false, error: "We couldn't place this order. Please try again." };

  const f = {
    name: clean(input.name, 80),
    phone: clean(input.phone, 20),
    email: clean(input.email, 120).toLowerCase(),
    address: clean(input.address, 300),
    city: clean(input.city, 60),
    pincode: clean(input.pincode, 6),
    method: clean(input.method, 30),
    note: clean(input.note, 300),
  };

  const errors: Record<string, string> = {};
  const mobile = indianMobile(f.phone);
  if (f.name.length < 2) errors.name = "Enter your full name.";
  if (!mobile) errors.phone = "Enter a 10 digit mobile number, like 98765 43210.";
  if (f.email && !EMAIL.test(f.email)) errors.email = "Enter an email like name@example.com, or leave it empty.";
  if (f.address.length < 8) errors.address = "Enter your house number, street and area.";
  if (f.city.length < 2) errors.city = "Enter your city.";
  if (!/^[1-9]\d{5}$/.test(f.pincode)) errors.pincode = "Enter your 6 digit PIN code.";
  if (!(checkoutMethods as readonly string[]).includes(f.method)) errors.method = "Choose how you'd like to pay.";
  if (Object.keys(errors).length) return { ok: false, error: "Check the highlighted fields.", fieldErrors: errors };

  // merge repeated lines and drop anything malformed
  const wanted = new Map<string, OrderLine>();
  for (const l of Array.isArray(input.lines) ? input.lines.slice(0, 20) : []) {
    if ((l?.kind !== "jar" && l?.kind !== "pack") || typeof l.id !== "string") continue;
    const qty = Math.floor(Number(l.qty));
    if (!(qty >= 1 && qty <= 20)) continue;
    const k = `${l.kind}:${l.id}`;
    wanted.set(k, { kind: l.kind, id: l.id, qty: Math.min(20, (wanted.get(k)?.qty ?? 0) + qty) });
  }
  if (!wanted.size) return { ok: false, error: "Your bag is empty. Add a scent or a pack first." };

  const phone = `+91 ${mobile!.slice(0, 5)} ${mobile!.slice(5)}`;
  const address = `${f.address}, ${f.city} ${f.pincode}`;

  const result = await updateStore((s): OrderResult => {
    // price every line from the store, never from the browser
    const lines: { name: string; qty: number; price: number; productId?: string }[] = [];
    for (const l of wanted.values()) {
      if (l.kind === "jar") {
        const p = s.products.find((x) => x.id === l.id && x.status === "active");
        if (!p) return { ok: false, error: "One of the scents in your bag is no longer sold. Remove it and try again." };
        if (p.stock < l.qty)
          return { ok: false, error: p.stock === 0 ? `${p.name} has just sold out. Remove it from your bag to continue.` : `Only ${p.stock} ${p.stock === 1 ? "jar" : "jars"} of ${p.name} ${p.stock === 1 ? "is" : "are"} left. Lower the quantity to continue.` };
        lines.push({ name: `INHALE ${p.name}`, qty: l.qty, price: p.price, productId: p.id });
      } else {
        const pack = packs.find((x) => x.id === l.id);
        if (!pack) return { ok: false, error: "One of the packs in your bag is no longer sold. Remove it and try again." };
        lines.push({ name: pack.name, qty: l.qty, price: pack.price });
      }
    }

    const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
    const shipping = shippingFor(subtotal);
    const total = subtotal + shipping;

    // take the jars out of stock
    for (const l of lines) {
      if (!l.productId) continue;
      const p = s.products.find((x) => x.id === l.productId)!;
      p.stock -= l.qty;
      p.updatedAt = timestamp();
    }

    // find the customer by email, else by phone; fill in only what we didn't know, never overwrite
    let c = (f.email && s.customers.find((x) => x.email === f.email)) || s.customers.find((x) => x.phone && lastTen(x.phone) === mobile);
    if (!c) {
      c = { id: newId(), name: f.name, email: f.email, phone, city: f.city, notes: "", address, createdAt: timestamp() };
      s.customers.push(c);
    } else {
      c.email ||= f.email;
      c.phone ||= phone;
      c.city ||= f.city;
      c.address ||= address;
    }

    let number: string;
    do number = `INH-${Array.from({ length: 6 }, () => CODE[randomInt(CODE.length)]).join("")}`;
    while (s.payments.some((p) => p.reference === number));

    const items = lines.map((l) => `${l.qty} × ${l.name}`).join(", ") + (shipping ? `, shipping ₹${shipping}` : "");
    const now = timestamp();
    s.payments.push({
      id: newId(),
      customerId: c.id,
      amount: total,
      method: f.method as "UPI" | "Cash on delivery",
      status: "pending",
      items,
      reference: number,
      source: "website",
      address: `${f.name}, ${phone}, ${address}`,
      note: f.note,
      date: now,
      createdAt: now,
    });

    return {
      ok: true,
      order: { number, name: f.name, phone, method: f.method, address, lines: lines.map(({ name, qty, price }) => ({ name, qty, price })), subtotal, shipping, total },
    };
  });

  if (result.ok) updateTag("products"); // stock changed, so the shop's sold-out state may too
  return result;
}
