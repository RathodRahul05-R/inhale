import type { Metadata } from "next";
import OrderPlaced from "@/components/checkout/OrderPlaced";

export const metadata: Metadata = { title: "Order placed — INHALE", robots: { index: false, follow: false } };

export default function OrderPlacedPage() {
  return <OrderPlaced />;
}
