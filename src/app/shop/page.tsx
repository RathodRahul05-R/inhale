import type { Metadata } from "next";
import ShopClient from "@/components/shop/ShopClient";
import { getShopProducts } from "@/lib/admin/shop";

export const metadata: Metadata = { title: "Shop — INHALE Herbal Inhaler" };

export default async function ShopPage() {
  // cached; refreshed the moment the owner saves a product in the admin panel
  const products = await getShopProducts();
  return <ShopClient products={products} />;
}
