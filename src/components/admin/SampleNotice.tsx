"use client";

import { clearSamples } from "@/lib/admin/actions";
import { ConfirmDelete, Icon } from "./ui";

export default function SampleNotice() {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-sun/70 bg-[#fdf9dc] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-3 text-sm text-ink">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sun/60 text-ink">
          <Icon name="alert" className="size-4" />
        </span>
        <span className="pt-1.5">
          <span className="font-semibold">Showing sample data.</span> Records marked Sample are examples. Clear them before you start real orders.
        </span>
      </p>
      <ConfirmDelete
        what="all sample customers and payments"
        detail="Only records marked Sample are removed. Your products and anything you added yourself stay. This can't be undone."
        label="Clear sample data"
        onConfirm={() => clearSamples()}
      />
    </div>
  );
}
