import { Suspense } from "react";
import type { Metadata } from "next";
import { getCustomers } from "@/lib/admin/data";
import CustomersClient from "@/components/admin/CustomersClient";
import Loading from "../loading";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  // the owner's data is read per request, so it streams in behind a placeholder shaped like the page
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const customers = await getCustomers();
  return <CustomersClient customers={customers} />;
}
