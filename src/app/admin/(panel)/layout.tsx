import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin/session";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PanelLoading />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

/** only a signed-in owner gets past this; everyone else goes to the login page */
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <AdminShell ownerEmail={process.env.ADMIN_EMAIL ?? "Owner"}>{children}</AdminShell>;
}

function PanelLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid min-h-svh place-items-center bg-[#f4f6f1]">
      <span className="size-8 animate-spin rounded-full border-2 border-ink/15 border-t-mint" />
    </div>
  );
}
