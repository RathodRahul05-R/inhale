/**
 * The public product list for the shop page. Cached and tagged "products",
 * so it loads instantly and refreshes the moment the owner saves a product.
 */
import { cacheTag } from "next/cache";
import { readStore } from "./store";
import type { ShopProduct } from "./types";

export async function getShopProducts(): Promise<ShopProduct[]> {
  "use cache";
  cacheTag("products");
  const { products } = await readStore();
  return products
    .filter((p) => p.status === "active")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(({ id, name, notes, description, price, stock, cap, body, swatch, images }) => ({
      id, name, notes, description, price, stock, cap, body, swatch, images: images ?? [],
    }));
}
