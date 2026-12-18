/**
 * A small JSON file store for the admin panel: data/store.json in the project folder.
 * Server only. Writes go through one queue and land atomically (write a temp file, then rename),
 * so two saves at once can never leave a half-written file.
 */
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Customer, Payment, Product, Store } from "./types";
import { DATA_DIR } from "./paths";

const DIR = DATA_DIR;
const FILE = path.join(DIR, "store.json");

const now = () => new Date().toISOString();

function seed(): Store {
  const t = now();
  const products: Product[] = [
    { id: "original", name: "Original", notes: "Peppermint · Camphor · Borneol", description: "The classic Thai blend. Cool, clear and familiar.", cap: "#3aa82a", body: "#57c335", swatch: "#4cb82e" },
    { id: "cool", name: "Extra Cool", notes: "Menthol · Eucalyptus · Mint", description: "A sharper, icier lift for long drives and flights.", cap: "#13907f", body: "#35bba3", swatch: "#1fa38f" },
    { id: "lemongrass", name: "Lemongrass", notes: "Lemongrass · Kaffir Lime · Plai", description: "Bright citrus and fresh herbs for slow afternoons.", cap: "#a7b913", body: "#c6d42a", swatch: "#b8c91e" },
    { id: "calm", name: "Night Calm", notes: "Holy Basil · Lavender · Plai", description: "A softer blend to wind down before bed.", cap: "#3b6fb0", body: "#5b8fd0", swatch: "#4a7fc2" },
  ].map((p) => ({ ...p, price: 179, stock: 120, status: "active" as const, createdAt: t, updatedAt: t }));

  // sample records so the pages aren't empty before real orders arrive; the owner can clear them in one click
  const c = (id: string, name: string, email: string, phone: string, city: string, daysAgo: number): Customer => ({
    id,
    name,
    email,
    phone,
    city,
    notes: "",
    sample: true,
    createdAt: new Date(Date.now() - daysAgo * 864e5).toISOString(),
  });
  const customers = [
    c("c1", "Ananya Iyer", "ananya.iyer@example.com", "+91 98200 11234", "Mumbai", 41),
    c("c2", "Kabir Mehta", "kabir.mehta@example.com", "+91 99100 45871", "Delhi", 33),
    c("c3", "Riya Reddy", "riya.reddy@example.com", "+91 90000 76523", "Hyderabad", 26),
    c("c4", "Arjun Nair", "arjun.nair@example.com", "+91 94470 22819", "Kochi", 18),
    c("c5", "Meera Joshi", "meera.joshi@example.com", "+91 98810 63307", "Pune", 9),
    c("c6", "Farah Khan", "farah.khan@example.com", "+91 97400 18852", "Bengaluru", 3),
  ];
  const p = (id: string, customerId: string, amount: number, method: Payment["method"], status: Payment["status"], items: string, daysAgo: number): Payment => {
    const date = new Date(Date.now() - daysAgo * 864e5).toISOString();
    return { id, customerId, amount, method, status, items, reference: `SAMPLE-${id.toUpperCase()}`, date, sample: true, createdAt: date };
  };
  const payments = [
    p("p1", "c1", 179, "UPI", "paid", "1 × Original", 40),
    p("p2", "c2", 350, "Card", "paid", "Duo Pack", 32),
    p("p3", "c3", 600, "UPI", "paid", "Gift Box", 25),
    p("p4", "c1", 358, "UPI", "paid", "2 × Extra Cool", 20),
    p("p5", "c4", 500, "Cash on delivery", "pending", "Family Pack", 17),
    p("p6", "c5", 179, "Net banking", "failed", "1 × Night Calm", 8),
    p("p7", "c5", 179, "UPI", "paid", "1 × Night Calm", 8),
    p("p8", "c2", 179, "Card", "refunded", "1 × Lemongrass", 6),
    p("p9", "c6", 350, "UPI", "paid", "Duo Pack", 2),
  ];
  return { products, customers, payments };
}

let queue: Promise<unknown> = Promise.resolve();

export async function readStore(): Promise<Store> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    const fresh = seed();
    await write(fresh);
    return fresh;
  }
}

async function write(store: Store) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

/** read, change and save the store as one step; changes queue up one after another */
export function updateStore<T>(change: (store: Store) => T): Promise<T> {
  const run = queue.then(async () => {
    const store = await readStore();
    const result = change(store);
    await write(store);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export const newId = () => randomUUID().slice(0, 8);
export const timestamp = now;
