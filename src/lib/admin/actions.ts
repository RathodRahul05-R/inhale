"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { adminConfigured, emailMatches, endSession, passwordMatches, requireAdmin, startSession } from "./session";
import { newId, readStore, timestamp, updateStore } from "./store";
import { isOurImage, MAX_IMAGES, removeImages, saveImage } from "./media";
import { paymentMethods, paymentStatuses, type FormState, type PaymentMethod, type PaymentStatus } from "./types";

/* ---------- small helpers ---------- */

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const HEX = /^#[0-9a-f]{6}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function int(f: FormData, k: string) {
  const raw = str(f, k, 20);
  if (raw === "") return NaN;
  const n = Number(raw);
  return Number.isFinite(n) ? n : NaN;
}

const fail = (fieldErrors: Record<string, string>): FormState => ({ error: "Check the highlighted fields.", fieldErrors });

/* ---------- sign in / out ---------- */

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured())
    return { error: "Owner sign-in isn't set up yet. Add ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET to .env.local." };
  const email = str(form, "email", 120);
  const password = String(form.get("password") ?? "");
  const fieldErrors: Record<string, string> = {};
  if (!email) fieldErrors.email = "Enter your email address.";
  else if (!EMAIL.test(email)) fieldErrors.email = "Enter an email like name@example.com.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  // check both, always, so the reply never hints which one was wrong
  const ok = [emailMatches(email), passwordMatches(password)].every(Boolean);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return { error: "That email and password don't match an owner account." };
  }
  await startSession(form.get("remember") === "on");
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

/* ---------- products ---------- */

function readProduct(form: FormData) {
  const data = {
    name: str(form, "name", 60),
    notes: str(form, "notes", 120),
    description: str(form, "description", 1000),
    price: int(form, "price"),
    stock: int(form, "stock"),
    status: str(form, "status") === "hidden" ? ("hidden" as const) : ("active" as const),
    cap: str(form, "cap", 7),
    body: str(form, "body", 7),
    swatch: str(form, "swatch", 7),
  };
  const errors: Record<string, string> = {};
  if (!data.name) errors.name = "Enter a product name.";
  if (!data.notes) errors.notes = "Enter the scent notes, for example Peppermint · Camphor · Borneol.";
  if (!Number.isInteger(data.price) || data.price < 1 || data.price > 100000) errors.price = "Enter a price in rupees, from 1 to 1,00,000.";
  if (!Number.isInteger(data.stock) || data.stock < 0 || data.stock > 100000) errors.stock = "Enter stock as a whole number, 0 or more.";
  for (const k of ["cap", "body", "swatch"] as const) if (!HEX.test(data[k])) errors[k] = "Pick a colour.";
  return { data, errors };
}

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id", 40);
  const { data, errors } = readProduct(form);

  // photos arrive in display order: a string keeps an existing photo, a File is a new upload
  const entries = form.getAll("image");
  if (entries.length > MAX_IMAGES) errors.images = `Add up to ${MAX_IMAGES} photos.`;
  const before = id ? ((await readStore()).products.find((p) => p.id === id)?.images ?? []) : [];
  for (const e of entries) {
    if (typeof e === "string" && !before.includes(e)) errors.images = "A photo couldn't be found. Remove it and add it again.";
    if (typeof e !== "string" && !e.type.startsWith("image/")) errors.images = "Photos must be JPG, PNG or WebP images.";
  }
  if (Object.keys(errors).length) return fail(errors);

  const images: string[] = [];
  const added: string[] = [];
  try {
    for (const e of entries) {
      if (typeof e === "string") images.push(e);
      else {
        const url = await saveImage(e);
        added.push(url);
        images.push(url);
      }
    }
  } catch (err) {
    await removeImages(added);
    const msg = (err as Error).message;
    return fail({ images: msg === "too-big" ? "Each photo must be under 4 MB." : "That file isn't a JPG, PNG or WebP photo." });
  }

  const missing = await updateStore((s) => {
    const t = timestamp();
    if (!id) {
      s.products.push({ id: newId(), ...data, images, createdAt: t, updatedAt: t });
      return false;
    }
    const p = s.products.find((x) => x.id === id);
    if (!p) return true;
    Object.assign(p, data, { images, updatedAt: t });
    return false;
  });
  if (missing) {
    await removeImages(added);
    return { error: "This product no longer exists. It may have been deleted." };
  }
  // photos the owner took off this product
  await removeImages(before.filter((u) => !images.includes(u) && isOurImage(u)));
  updateTag("products");
  return { ok: true };
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  const gone = await updateStore((s) => {
    const p = s.products.find((x) => x.id === id);
    s.products = s.products.filter((x) => x.id !== id);
    return p?.images ?? [];
  });
  await removeImages(gone);
  updateTag("products");
}

export async function setProductStatus(id: string, status: "active" | "hidden") {
  await requireAdmin();
  await updateStore((s) => {
    const p = s.products.find((x) => x.id === id);
    if (p) Object.assign(p, { status, updatedAt: timestamp() });
  });
  updateTag("products");
}

/* ---------- customers ---------- */

export async function saveCustomer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id", 40);
  const data = {
    name: str(form, "name", 80),
    email: str(form, "email", 120).toLowerCase(),
    phone: str(form, "phone", 30),
    city: str(form, "city", 60),
    notes: str(form, "notes", 500),
  };
  const errors: Record<string, string> = {};
  if (!data.name) errors.name = "Enter the customer's name.";
  if (data.email && !EMAIL.test(data.email)) errors.email = "Enter an email like name@example.com.";
  if (data.phone && !/^[+\d][\d\s-]{6,}$/.test(data.phone)) errors.phone = "Enter a phone number with digits only, like +91 98765 43210.";
  if (!data.email && !data.phone) errors.email = "Add an email or a phone number so you can reach them.";
  if (Object.keys(errors).length) return fail(errors);

  const result = await updateStore((s) => {
    if (data.email && s.customers.some((c) => c.email === data.email && c.id !== id)) return "duplicate";
    if (!id) {
      s.customers.push({ id: newId(), ...data, createdAt: timestamp() });
      return "ok";
    }
    const c = s.customers.find((x) => x.id === id);
    if (!c) return "missing";
    Object.assign(c, data, { sample: false });
    return "ok";
  });
  if (result === "duplicate") return fail({ email: "Another customer already uses this email." });
  if (result === "missing") return { error: "This customer no longer exists. They may have been deleted." };
  refresh();
  return { ok: true };
}

export async function deleteCustomer(id: string) {
  await requireAdmin();
  await updateStore((s) => {
    s.customers = s.customers.filter((c) => c.id !== id);
  });
  refresh();
}

/* ---------- payments ---------- */

export async function savePayment(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id", 40);
  const method = str(form, "method") as PaymentMethod;
  const status = str(form, "status") as PaymentStatus;
  const date = str(form, "date", 10);
  const data = {
    customerId: str(form, "customerId", 40),
    amount: int(form, "amount"),
    method,
    status,
    items: str(form, "items", 200),
    reference: str(form, "reference", 80),
  };
  const errors: Record<string, string> = {};
  if (!data.customerId) errors.customerId = "Choose a customer.";
  if (!Number.isInteger(data.amount) || data.amount < 1 || data.amount > 10000000) errors.amount = "Enter the amount in rupees, 1 or more.";
  if (!paymentMethods.includes(method)) errors.method = "Choose how they paid.";
  if (!paymentStatuses.includes(status)) errors.status = "Choose a status.";
  if (!data.items) errors.items = "Say what was bought, for example 2 × Original.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) errors.date = "Pick the payment date.";
  if (Object.keys(errors).length) return fail(errors);

  const iso = new Date(`${date}T12:00:00`).toISOString();
  const result = await updateStore((s) => {
    if (!s.customers.some((c) => c.id === data.customerId)) return "no-customer";
    if (!id) {
      s.payments.push({ id: newId(), ...data, date: iso, createdAt: timestamp() });
      return "ok";
    }
    const p = s.payments.find((x) => x.id === id);
    if (!p) return "missing";
    Object.assign(p, data, { date: iso, sample: false });
    return "ok";
  });
  if (result === "no-customer") return fail({ customerId: "That customer no longer exists. Choose another." });
  if (result === "missing") return { error: "This payment no longer exists. It may have been deleted." };
  refresh();
  return { ok: true };
}

export async function setPaymentStatus(id: string, status: PaymentStatus) {
  await requireAdmin();
  if (!paymentStatuses.includes(status)) return;
  await updateStore((s) => {
    const p = s.payments.find((x) => x.id === id);
    if (p) p.status = status;
  });
  refresh();
}

export async function deletePayment(id: string) {
  await requireAdmin();
  await updateStore((s) => {
    s.payments = s.payments.filter((p) => p.id !== id);
  });
  refresh();
}

/* ---------- sample data ---------- */

export async function clearSamples() {
  await requireAdmin();
  await updateStore((s) => {
    s.payments = s.payments.filter((p) => !p.sample);
    s.customers = s.customers.filter((c) => !c.sample);
  });
  refresh();
}
