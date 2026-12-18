import type { Metadata } from "next";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import { getShopProducts } from "@/lib/admin/shop";

export const metadata: Metadata = { title: "Checkout — INHALE", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  // today's prices and stock, so the summary matches what the order will cost
  const products = await getShopProducts();
  return <CheckoutClient products={products.map(({ id, name, price, stock }) => ({ id, name, price, stock }))} />;
}
