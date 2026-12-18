import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts } from "@/lib/admin/data";
import ProductsClient from "@/components/admin/ProductsClient";
import Loading from "../loading";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  // the owner's data is read per request, so it streams in behind a placeholder shaped like the page
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const products = await getProducts();
  return <ProductsClient products={products} />;
}
