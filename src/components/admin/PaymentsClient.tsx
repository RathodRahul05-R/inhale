"use client";

import { Fragment, useActionState, useCallback, useDeferredValue, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { deletePayment, savePayment, setPaymentStatus } from "@/lib/admin/actions";
import type { PaymentRow } from "@/lib/admin/data";
import { paymentMethods, paymentStatuses, type PaymentStatus } from "@/lib/admin/types";
import {
  Avatar,
  Badge,
  Button,
  cardCls,
  ConfirmDelete,
  Drawer,
  Empty,
  Field,
  Icon,
  IconButton,
  type IconName,
  inputCls,
  inr,
  keepValues,
  PageHead,
  SearchBox,
  Segmented,
  shortDate,
  StatCard,
  useFlash,
} from "./ui";

type Cust = { id: string; name: string };
type Filter = "all" | PaymentStatus;

const methodIcon: Record<string, IconName> = { UPI: "phone", Card: "card", "Net banking": "globe", "Cash on delivery": "rupee" };

export default function PaymentsClient({ payments, customers }: { payments: PaymentRow[]; customers: Cust[] }) {
  const [editing, setEditing] = useState<PaymentRow | "new" | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim().toLowerCase());
  const [open, setOpen] = useState<string | null>(null);
  const [flash, setFlash] = useFlash();
  const close = useCallback(() => setEditing(null), []);

  const of = (s: PaymentStatus) => payments.filter((p) => p.status === s);
  const sum = (s: PaymentStatus) => of(s).reduce((n, p) => n + p.amount, 0);
  const shown = payments
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => !query || [p.customerName, p.items, p.reference, p.method].some((v) => v.toLowerCase().includes(query)));
  const canAdd = customers.length > 0;

  return (
    <div className="space-y-6">
      <PageHead
        title="Payments"
        sub="Every order and what was paid. Recording a payment here doesn't charge anyone."
        action={
          <Button icon="plus" onClick={() => setEditing("new")} disabled={!canAdd} title={canAdd ? undefined : "Add a customer first"}>
            Record payment
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard feature icon="rupee" label="Received" value={inr(sum("paid"))} sub={`${of("paid").length} paid ${of("paid").length === 1 ? "payment" : "payments"}`} />
        <StatCard icon="clock" tone="sun" label="Waiting" value={inr(sum("pending"))} sub={`${of("pending").length} pending`} />
        <StatCard icon="trend" tone="sky" label="Refunded" value={inr(sum("refunded"))} sub={`${of("refunded").length} refunded`} />
        <StatCard icon="alert" tone="teal" label="Failed" value={inr(sum("failed"))} sub={`${of("failed").length} failed`} />
      </div>

      {!canAdd && payments.length === 0 ? (
        <Empty
          icon="users"
          title="Add a customer first"
          text="Every payment belongs to a customer. Website orders add both on their own. To record one yourself, add the customer first."
          action={
            <Link href="/admin/customers" className="inline-flex rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-deep">
              Go to Customers
            </Link>
          }
        />
      ) : payments.length === 0 ? (
        <Empty
          icon="card"
          title="No payments yet"
          text="Website orders appear here as pending. Record a payment when a customer pays you by UPI, card or cash."
          action={
            <Button icon="plus" onClick={() => setEditing("new")}>
              Record payment
            </Button>
          }
        />
      ) : (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="flex flex-col gap-3 border-b border-ink/[0.06] p-4 lg:flex-row lg:items-center lg:justify-between">
            <Segmented
              label="Filter by status"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All", count: payments.length },
                ...paymentStatuses.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1), count: of(s).length })),
              ]}
            />
            <SearchBox value={q} onChange={setQ} placeholder="Customer, item or reference" label="Search payments" />
          </div>

          {shown.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-semibold text-ink">No matching payments</p>
              <p className="mt-1 text-sm text-ink-soft">{q.trim() ? `Nothing matches “${q.trim()}”.` : "Choose another status to see more."}</p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-mist/50 text-xs text-ink-soft">
                    <tr>
                      <th className="px-5 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Items</th>
                      <th className="px-4 py-3 font-medium">Paid by</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 text-right font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-5 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((p) => {
                      const extra = Boolean(p.address || p.note);
                      const isOpen = open === p.id;
                      return (
                        <Fragment key={p.id}>
                          <tr className={`border-t border-ink/[0.06] transition-colors hover:bg-mist/40 ${isOpen ? "bg-mist/40" : ""}`}>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <Avatar name={p.customerName} size="size-9" />
                                <div className="min-w-0">
                                  <p className="flex items-center gap-2 font-semibold text-ink">
                                    <span className="truncate">{p.customerName}</span>
                                    {p.sample && <Badge tone="sample">Sample</Badge>}
                                  </p>
                                  <p className="flex items-center gap-1.5 text-xs text-ink-soft">
                                    {p.source === "website" && <Badge tone="web">Website</Badge>}
                                    {p.reference ? <span className="truncate font-mono">{p.reference}</span> : !p.source || p.source === "admin" ? "Added by you" : null}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="max-w-[220px] px-4 py-4 text-ink-soft">
                              <span className="line-clamp-2">{p.items}</span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-ink-soft">
                              <span className="flex items-center gap-2">
                                <Icon name={methodIcon[p.method] ?? "card"} className="size-4 text-ink/35" />
                                {p.method}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-ink-soft">{shortDate(p.date)}</td>
                            <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-ink">{inr(p.amount)}</td>
                            <td className="px-4 py-4">
                              <StatusSelect p={p} onChanged={(s) => setFlash(`Marked ${s}`)} />
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-0.5">
                                {extra && (
                                  <IconButton
                                    icon="chevronDown"
                                    label={isOpen ? "Hide delivery details" : "Show delivery details"}
                                    aria-expanded={isOpen}
                                    onClick={() => setOpen(isOpen ? null : p.id)}
                                    className={`transition-[color,background-color,rotate] duration-300 ${isOpen ? "rotate-180" : ""}`}
                                  />
                                )}
                                <Actions p={p} onEdit={() => setEditing(p)} onDeleted={() => setFlash("Payment deleted")} />
                              </div>
                            </td>
                          </tr>
                          {extra && isOpen && (
                            <tr className="bg-mist/40">
                              <td colSpan={7} className="px-5 pb-4">
                                <OrderInfo p={p} />
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-ink/[0.06] md:hidden">
                {shown.map((p) => (
                  <li key={p.id} className="space-y-3 p-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={p.customerName} size="size-9" />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                          {p.customerName}
                          {p.sample && <Badge tone="sample">Sample</Badge>}
                          {p.source === "website" && <Badge tone="web">Website</Badge>}
                        </p>
                        <p className="text-xs text-ink-soft">
                          {p.items} · {p.method} · {shortDate(p.date)}
                        </p>
                      </div>
                      <p className="font-semibold tabular-nums text-ink">{inr(p.amount)}</p>
                    </div>
                    <OrderInfo p={p} />
                    <div className="flex items-center justify-between gap-2">
                      <StatusSelect p={p} onChanged={(s) => setFlash(`Marked ${s}`)} />
                      <Actions p={p} onEdit={() => setEditing(p)} onDeleted={() => setFlash("Payment deleted")} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="flex flex-wrap justify-between gap-2 border-t border-ink/[0.06] px-5 py-3 text-xs text-ink-soft">
            <span>
              Showing {shown.length} of {payments.length} {payments.length === 1 ? "payment" : "payments"}
            </span>
            <span className="tabular-nums">Total shown: {inr(shown.reduce((n, p) => n + p.amount, 0))}</span>
          </p>
        </div>
      )}

      <Drawer
        open={editing !== null}
        onClose={close}
        title={editing === "new" ? "Record payment" : "Edit payment"}
        sub={editing === "new" ? "A record for your books. Nobody is charged." : undefined}
      >
        {editing !== null && (
          <PaymentForm
            key={editing === "new" ? "new" : editing.id}
            payment={editing === "new" ? null : editing}
            customers={customers}
            onSaved={(isNew) => {
              close();
              setFlash(isNew ? "Payment recorded" : "Payment saved");
            }}
          />
        )}
      </Drawer>
      {flash}
    </div>
  );
}

/** delivery address and the customer's note, on website orders */
function OrderInfo({ p }: { p: PaymentRow }) {
  if (!p.address && !p.note) return null;
  return (
    <div className="grid gap-3 rounded-xl border border-ink/[0.07] bg-white p-3.5 text-sm sm:grid-cols-2">
      {p.address && (
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
            <Icon name="pin" className="size-3.5" /> Deliver to
          </p>
          <p className="mt-1 text-ink">{p.address}</p>
        </div>
      )}
      {p.note && (
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
            <Icon name="note" className="size-3.5" /> Customer note
          </p>
          <p className="mt-1 text-ink">{p.note}</p>
        </div>
      )}
    </div>
  );
}

const statusColor: Record<PaymentStatus, string> = {
  paid: "bg-mint/12 text-deep",
  pending: "bg-sun/35 text-[#5c4d00]",
  failed: "bg-[#c0392b]/10 text-[#a93226]",
  refunded: "bg-[#4a7fc2]/12 text-[#2d5a94]",
};

function StatusSelect({ p, onChanged }: { p: PaymentRow; onChanged: (s: PaymentStatus) => void }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={`Status of the payment from ${p.customerName}`}
      value={p.status}
      disabled={pending}
      onChange={(e) => {
        const s = e.target.value as PaymentStatus;
        start(async () => {
          await setPaymentStatus(p.id, s);
          onChanged(s);
        });
      }}
      className={`cursor-pointer appearance-none rounded-full border-0 py-1 pl-3 pr-7 text-xs font-semibold capitalize outline-none focus-visible:ring-2 focus-visible:ring-mint disabled:opacity-60 ${statusColor[p.status]}`}
      style={{
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%2310301c' stroke-width='1.5'/%3E%3C/svg%3E\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 10px center",
        backgroundSize: "9px",
      }}
    >
      {paymentStatuses.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}

function Actions({ p, onEdit, onDeleted }: { p: PaymentRow; onEdit: () => void; onDeleted: () => void }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <IconButton icon="edit" label={`Edit the ${inr(p.amount)} payment from ${p.customerName}`} onClick={onEdit} />
      <ConfirmDelete
        asIcon
        what={`this ${inr(p.amount)} payment`}
        detail={`The ${inr(p.amount)} payment from ${p.customerName} on ${shortDate(p.date)} will be removed from your records. This can't be undone.`}
        onConfirm={async () => {
          await deletePayment(p.id);
          onDeleted();
        }}
      />
    </div>
  );
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const localDay = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function PaymentForm({ payment, customers, onSaved }: { payment: PaymentRow | null; customers: Cust[]; onSaved: (isNew: boolean) => void }) {
  const [state, action, pending] = useActionState(savePayment, undefined);
  const e = state?.fieldErrors ?? {};

  useEffect(() => {
    if (state?.ok) onSaved(!payment);
  }, [state, payment, onSaved]);

  return (
    <form onSubmit={keepValues(action)} className="space-y-5" noValidate>
      {payment && <input type="hidden" name="id" value={payment.id} />}
      <Field label="Customer" error={e.customerId}>
        {(p) => (
          <select {...p} name="customerId" defaultValue={payment?.customerId ?? ""} className={inputCls}>
            <option value="" disabled>
              Choose a customer
            </option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="What they bought" error={e.items}>
        {(p) => <input {...p} name="items" defaultValue={payment?.items} maxLength={200} placeholder="2 × Original" className={inputCls} />}
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Amount (₹)" error={e.amount}>
          {(p) => <input {...p} name="amount" type="number" inputMode="numeric" min={1} step={1} defaultValue={payment?.amount} className={inputCls} />}
        </Field>
        <Field label="Date" error={e.date}>
          {(p) => <input {...p} name="date" type="date" defaultValue={payment ? localDay(payment.date) : today()} max={today()} className={inputCls} />}
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Paid by" error={e.method}>
          {(p) => (
            <select {...p} name="method" defaultValue={payment?.method ?? "UPI"} className={inputCls}>
              {paymentMethods.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Status" error={e.status}>
          {(p) => (
            <select {...p} name="status" defaultValue={payment?.status ?? "paid"} className={`${inputCls} capitalize`}>
              {paymentStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <Field label="Reference" hint="Optional. The UPI or bank transaction ID, so you can match it later.">
        {(p) => <input {...p} name="reference" defaultValue={payment?.reference} maxLength={80} autoComplete="off" className={inputCls} />}
      </Field>
      {state?.error && !Object.keys(e).length && (
        <p role="alert" className="rounded-xl bg-[#c0392b]/8 px-3.5 py-2.5 text-sm text-[#a93226]">
          {state.error}
        </p>
      )}
      <Button type="submit" busy={pending} className="w-full py-3">
        {pending ? "Saving…" : payment ? "Save changes" : "Record payment"}
      </Button>
    </form>
  );
}
