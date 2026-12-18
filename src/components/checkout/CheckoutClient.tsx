"use client";

import { useId, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { itemKey, useCart, type CartItem } from "@/components/CartProvider";
import { packs, shippingFor } from "@/lib/content";
import { checkoutMethods, type CheckoutMethod } from "@/lib/checkout";
import { placeOrder } from "@/lib/orders";

type P = { id: string; name: string; price: number; stock: number };
export const LAST_ORDER = "inhale-last-order";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const ease = [0.22, 1, 0.36, 1] as const;
const field =
  "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink/35 focus:border-mint focus:ring-4 focus:ring-mint/15 aria-[invalid=true]:border-[#c0392b] aria-[invalid=true]:ring-[#c0392b]/10";

const methodText: Record<CheckoutMethod, string> = {
  "Cash on delivery": "Pay in cash when your order arrives.",
  UPI: "Pay by UPI when your order arrives.",
};

/** today's price for a bag line, or why it can't be bought */
function priced(item: CartItem, products: P[]) {
  if (item.kind === "jar") {
    const p = products.find((x) => x.id === item.id);
    if (!p) return { price: item.price, problem: "No longer sold. Remove it to continue." };
    if (p.stock < item.qty) return { price: p.price, problem: p.stock === 0 ? "Sold out. Remove it to continue." : `Only ${p.stock} left. Lower the quantity.` };
    return { price: p.price, problem: null };
  }
  const pack = packs.find((x) => x.id === item.id);
  return pack ? { price: pack.price, problem: null } : { price: item.price, problem: "No longer sold. Remove it to continue." };
}

export default function CheckoutClient({ products }: { products: P[] }) {
  const { items, ready, clear, remove } = useCart();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [method, setMethod] = useState<CheckoutMethod>("Cash on delivery");
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", city: "", pincode: "", note: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const lines = items.map((i) => ({ item: i, ...priced(i, products) }));
  const subtotal = lines.reduce((n, l) => n + l.price * l.item.qty, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const blocked = lines.some((l) => l.problem);
  const hasPack = items.some((i) => i.kind === "pack");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await placeOrder({ ...form, method, lines: items.map(({ kind, id, qty }) => ({ kind, id, qty })) });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setError(res.error);
        // send the eye to the first problem
        requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true], #checkout-error")?.focus());
        return;
      }
      sessionStorage.setItem(LAST_ORDER, JSON.stringify(res.order));
      clear();
      router.push("/checkout/done");
    });
  };

  if (!ready) return <div className="min-h-svh" aria-busy="true" />;

  if (!items.length)
    return (
      <section className="mx-auto flex min-h-[80svh] max-w-md flex-col items-center justify-center px-6 pt-24 text-center">
        <Image src="/jar-cutout.webp" alt="" width={90} height={175} className="w-16 opacity-80" />
        <h1 className="mt-6 font-display text-4xl text-ink">Your bag is empty</h1>
        <p className="mt-2 text-ink-soft">Add a scent or a pack, then come back here to order.</p>
        <Link href="/shop" className="mt-8 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-mist transition-colors hover:bg-mint">
          Go to the shop
        </Link>
      </section>
    );

  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-24 pt-28 md:px-10 md:pt-32">
      <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="font-display text-5xl leading-none text-ink md:text-7xl">
        Checkout
      </motion.h1>
      <p className="mt-3 text-ink-soft">You pay when your order arrives. Nothing is charged now.</p>

      <form onSubmit={submit} noValidate className="mt-10 grid items-start gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div className="space-y-10">
          <Group title="Your details">
            <Input label="Full name" name="name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Mobile number" name="phone" type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel-national" placeholder="98765 43210" hint="We call this number if there's a problem with delivery." />
              <Input label="Email (optional)" name="email" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" placeholder="name@example.com" />
            </div>
          </Group>

          <Group title="Delivery address">
            <Input label="House number, street and area" name="address" value={form.address} onChange={set("address")} error={errors.address} autoComplete="street-address" multiline />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="City" name="city" value={form.city} onChange={set("city")} error={errors.city} autoComplete="address-level2" />
              <Input label="PIN code" name="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={set("pincode")} error={errors.pincode} autoComplete="postal-code" placeholder="500001" />
            </div>
          </Group>

          <Group title="Payment">
            <div role="radiogroup" aria-label="How you'll pay" className="grid gap-3 sm:grid-cols-2">
              {checkoutMethods.map((m) => (
                <label
                  key={m}
                  className={`relative flex cursor-pointer flex-col rounded-2xl border bg-white p-4 transition-[border-color,box-shadow] duration-200 ${
                    method === m ? "border-mint ring-4 ring-mint/15" : "border-ink/15 hover:border-ink/35"
                  }`}
                >
                  <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
                  <span className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{m}</span>
                    <span className={`grid size-5 place-items-center rounded-full border-2 transition-colors ${method === m ? "border-mint bg-mint" : "border-ink/25"}`}>
                      {method === m && <span className="size-2 rounded-full bg-white" />}
                    </span>
                  </span>
                  <span className="mt-1 text-sm text-ink-soft">{methodText[m]}</span>
                </label>
              ))}
            </div>
          </Group>

          <Group title="Note for us">
            <Input
              label={hasPack ? "Which scents would you like in your pack?" : "Anything we should know? (optional)"}
              name="note"
              value={form.note}
              onChange={set("note")}
              multiline
              placeholder={hasPack ? "For example: 2 Original, 1 Night Calm" : "Delivery instructions, a gift message…"}
            />
          </Group>

          {/* bots fill every field; people never see this one */}
          <input type="text" name="website" value={form.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        </div>

        {/* summary */}
        <aside className="rounded-[2rem] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(16,48,28,.45)] lg:sticky lg:top-28" aria-label="Order summary">
          <h2 className="text-lg font-semibold text-ink">Your order</h2>
          <ul className="mt-4 divide-y divide-ink/8">
            {lines.map(({ item, price, problem }) => (
              <li key={itemKey(item)} className="flex gap-3 py-3">
                <span className="relative grid size-14 shrink-0 place-items-center rounded-xl" style={{ background: item.swatch ? `${item.swatch}22` : "#f4f3ec" }}>
                  <Image src="/jar-cutout.webp" alt="" width={28} height={54} className="h-10 w-auto" />
                  <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">{item.qty}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">{item.name}</p>
                  <p className="text-xs text-ink-soft">{item.qty > 1 ? `${item.qty} × ${inr(price)}` : item.kind === "pack" ? "Pack" : "Jar"}</p>
                  {problem && (
                    <p className="mt-1 text-xs font-medium text-[#a93226]">
                      {problem}{" "}
                      <button type="button" onClick={() => remove(itemKey(item))} className="underline underline-offset-2">
                        Remove
                      </button>
                    </p>
                  )}
                </div>
                <p className="font-semibold tabular-nums text-ink">{inr(price * item.qty)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-2 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums text-ink">{inr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Shipping</dt>
              <dd className="tabular-nums text-ink">{shipping ? inr(shipping) : "Free"}</dd>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="text-3xl font-semibold tabular-nums text-ink">{inr(total)}</dd>
            </div>
          </dl>

          {error && (
            <p id="checkout-error" tabIndex={-1} role="alert" className="mt-4 rounded-2xl bg-[#c0392b]/8 px-4 py-3 text-sm text-[#a93226] outline-none">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || blocked}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-base font-semibold text-mist transition-[background-color,scale] duration-200 hover:bg-mint active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            {pending && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
            {pending ? "Placing your order…" : `Place order, ${inr(total)}`}
          </button>
          <p className="mt-3 text-center text-xs text-ink-soft">{method === "UPI" ? "Pay by UPI" : "Pay in cash"} when it arrives.</p>
        </aside>
      </form>
    </section>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-4 font-display text-2xl text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}

function Input({
  label,
  error,
  hint,
  multiline,
  ...rest
}: { label: string; error?: string; hint?: string; multiline?: boolean } & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const msg = `${id}-msg`;
  const props = { id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? msg : undefined, className: field };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {multiline ? <textarea {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} {...props} rows={2} className={`${field} resize-y`} /> : <input {...(rest as React.InputHTMLAttributes<HTMLInputElement>)} {...props} />}
      {(error || hint) && (
        <p id={msg} className={`mt-1.5 text-xs ${error ? "text-[#c0392b]" : "text-ink-soft"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
