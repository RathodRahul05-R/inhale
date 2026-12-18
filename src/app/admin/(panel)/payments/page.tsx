import { Suspense } from "react";
import type { Metadata } from "next";
import { getPayments } from "@/lib/admin/data";
import PaymentsClient from "@/components/admin/PaymentsClient";
import Loading from "../loading";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  // the owner's data is read per request, so it streams in behind a placeholder shaped like the page
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const { payments, customers } = await getPayments();
  return <PaymentsClient payments={payments} customers={customers} />;
}
