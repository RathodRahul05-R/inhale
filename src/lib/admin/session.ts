/**
 * Owner sign-in for the admin panel. Server only.
 * The session is a signed cookie: "<expiry>.<hmac>", signed with ADMIN_SESSION_SECRET.
 * Nothing secret is stored in the cookie, and it can't be forged without the secret.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE = "inhale_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days with "Remember me"
const SHORT_AGE = 60 * 60 * 12; // 12 hours otherwise, and the cookie ends with the browser

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET is missing or too short. Set it in .env.local.");
  return s;
}

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** compare the typed password with ADMIN_PASSWORD without leaking timing */
export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const h = (v: string) => createHmac("sha256", "inhale-pw").update(v).digest();
  return timingSafeEqual(h(input), h(expected));
}

/** the owner's email, ADMIN_EMAIL, compared without case or spaces */
export function emailMatches(input: string) {
  const expected = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(expected) && safeEqual(input.trim().toLowerCase(), expected!);
}

export const adminConfigured = () =>
  Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET);

export async function startSession(remember = true) {
  const age = remember ? MAX_AGE : SHORT_AGE;
  const expires = Math.floor(Date.now() / 1000) + age;
  const value = `${expires}.${sign(String(expires))}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: MAX_AGE } : {}),
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  await connection(); // a login check belongs to each request, never to a prerender
  if (!adminConfigured()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, mac] = raw.split(".");
  if (!exp || !mac || !safeEqual(mac, sign(exp))) return false;
  return Number(exp) * 1000 > Date.now();
}

/** every admin page and action calls this first */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/login");
}
