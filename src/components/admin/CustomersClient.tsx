"use client";

import { useActionState, useCallback, useDeferredValue, useEffect, useState } from "react";
import { deleteCustomer, saveCustomer } from "@/lib/admin/actions";
import type { CustomerRow } from "@/lib/admin/data";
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

type View = "all" | "buyers" | "none";

export default function CustomersClient({ customers }: { customers: CustomerRow[] }) {
  const [editing, setEditing] = useState<CustomerRow | "new" | null>(null);
  const [view, setView] = useState<View>("all");
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim().toLowerCase());
  const [flash, setFlash] = useFlash();
  const close = useCallback(() => setEditing(null), []);

  const buyers = customers.filter((c) => c.orders > 0);
  const repeat = customers.filter((c) => c.orders > 1).length;
  const spent = customers.reduce((n, c) => n + c.spent, 0);
  const [since, setSince] = useState(0);
  useEffect(() => setSince(Date.now() - 30 * 864e5), []);
  const fresh = since ? customers.filter((c) => Date.parse(c.createdAt) >= since).length : 0;

  const shown = customers
    .filter((c) => (view === "buyers" ? c.orders > 0 : view === "none" ? c.orders === 0 : true))
    .filter((c) => !query || [c.name, c.email, c.phone, c.city].some((v) => v.toLowerCase().includes(query)));

  return (
    <div className="space-y-6">
      <PageHead
        title="Customers"
        sub="Everyone who has bought from you, with their contact details and what they've spent."
        action={
          <Button icon="plus" onClick={() => setEditing("new")}>
            Add customer
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard feature icon="users" label="Total customers" value={String(customers.length)} sub={`${buyers.length} have placed an order`} />
        <StatCard icon="star" tone="sun" label="Repeat customers" value={String(repeat)} sub="Two or more orders" />
        <StatCard icon="rupee" tone="mint" label="Total spent" value={inr(spent)} sub="Paid orders only" />
        <StatCard icon="calendar" tone="sky" label="New this month" value={String(fresh)} sub="Joined in the last 30 days" />
      </div>

      {customers.length === 0 ? (
        <Empty
          icon="users"
          title="No customers yet"
          text="Website orders add customers here on their own. You can also add someone yourself, for example a shop that orders by phone."
          action={
            <Button icon="plus" onClick={() => setEditing("new")}>
              Add customer
            </Button>
          }
        />
      ) : (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="flex flex-col gap-3 border-b border-ink/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <Segmented
              label="Show customers"
              value={view}
              onChange={setView}
              options={[
                { value: "all", label: "All", count: customers.length },
                { value: "buyers", label: "Ordered", count: buyers.length },
                { value: "none", label: "No orders yet", count: customers.length - buyers.length },
              ]}
            />
            <SearchBox value={q} onChange={setQ} placeholder="Name, email, phone or city" label="Search customers" />
          </div>

          {shown.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-semibold text-ink">No matching customers</p>
              <p className="mt-1 text-sm text-ink-soft">{q.trim() ? `Nothing matches “${q.trim()}”. Try a phone number or city.` : "Switch the filter back to All."}</p>
            </div>
          ) : (
            <>
              {/* desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-mist/50 text-xs text-ink-soft">
                    <tr>
                      <th className="px-5 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Contact</th>
                      <th className="px-4 py-3 font-medium">City</th>
                      <th className="px-4 py-3 text-right font-medium">Orders</th>
                      <th className="px-4 py-3 text-right font-medium">Spent</th>
                      <th className="px-4 py-3 font-medium">Last order</th>
                      <th className="px-5 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/[0.06]">
                    {shown.map((c) => (
                      <tr key={c.id} className="transition-colors hover:bg-mist/40">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={c.name} />
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 font-semibold text-ink">
                                <span className="truncate">{c.name}</span>
                                {c.sample && <Badge tone="sample">Sample</Badge>}
                              </p>
                              <p className="text-xs text-ink-soft">Since {shortDate(c.createdAt)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Contact c={c} />
                        </td>
                        <td className="px-4 py-4 text-ink-soft">{c.city || <span className="text-ink/35">Not given</span>}</td>
                        <td className="px-4 py-4 text-right tabular-nums text-ink">{c.orders}</td>
                        <td className="px-4 py-4 text-right font-semibold tabular-nums text-ink">{inr(c.spent)}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-ink-soft">{c.lastPayment ? shortDate(c.lastPayment) : <span className="text-ink/35">None yet</span>}</td>
                        <td className="px-5 py-4">
                          <Actions c={c} onEdit={() => setEditing(c)} onDeleted={() => setFlash(`${c.name} deleted`)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* phone list */}
              <ul className="divide-y divide-ink/[0.06] md:hidden">
                {shown.map((c) => (
                  <li key={c.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={c.name} />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                          {c.name}
                          {c.sample && <Badge tone="sample">Sample</Badge>}
                        </p>
                        <div className="mt-1.5">
                          <Contact c={c} />
                        </div>
                      </div>
                      <Actions c={c} onEdit={() => setEditing(c)} onDeleted={() => setFlash(`${c.name} deleted`)} />
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-mist/60 p-3 text-xs">
                      <div>
                        <dt className="text-ink-soft">Orders</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums text-ink">{c.orders}</dd>
                      </div>
                      <div>
                        <dt className="text-ink-soft">Spent</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums text-ink">{inr(c.spent)}</dd>
                      </div>
                      <div>
                        <dt className="text-ink-soft">City</dt>
                        <dd className="mt-0.5 truncate font-semibold text-ink">{c.city || "Not given"}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="border-t border-ink/[0.06] px-5 py-3 text-xs text-ink-soft">
            Showing {shown.length} of {customers.length} {customers.length === 1 ? "customer" : "customers"}
          </p>
        </div>
      )}

      <Drawer
        open={editing !== null}
        onClose={close}
        title={editing === "new" ? "Add customer" : `Edit ${editing?.name ?? ""}`}
        sub={editing === "new" ? "Add an email or a phone number so you can reach them" : undefined}
      >
        {editing !== null && (
          <CustomerForm
            key={editing === "new" ? "new" : editing.id}
            customer={editing === "new" ? null : editing}
            onSaved={(name, isNew) => {
              close();
              setFlash(isNew ? `${name} added` : `${name} saved`);
            }}
          />
        )}
      </Drawer>
      {flash}
    </div>
  );
}

function Contact({ c }: { c: CustomerRow }) {
  if (!c.email && !c.phone) return <span className="text-ink/35">No contact details</span>;
  return (
    <div className="space-y-1 text-ink-soft">
      {c.email && (
        <a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-ink">
          <Icon name="mail" className="size-4 shrink-0 text-ink/35" />
          <span className="truncate">{c.email}</span>
        </a>
      )}
      {c.phone && (
        <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 tabular-nums hover:text-ink">
          <Icon name="phone" className="size-4 shrink-0 text-ink/35" />
          {c.phone}
        </a>
      )}
    </div>
  );
}

function Actions({ c, onEdit, onDeleted }: { c: CustomerRow; onEdit: () => void; onDeleted: () => void }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <IconButton icon="edit" label={`Edit ${c.name}`} onClick={onEdit} />
      <ConfirmDelete
        asIcon
        what={c.name}
        detail={
          c.orders
            ? `${c.name} has ${c.orders} ${c.orders === 1 ? "payment" : "payments"}. Those stay on the Payments page, marked "Deleted customer". This can't be undone.`
            : `${c.name} and their contact details will be removed. This can't be undone.`
        }
        onConfirm={async () => {
          await deleteCustomer(c.id);
          onDeleted();
        }}
      />
    </div>
  );
}

function CustomerForm({ customer, onSaved }: { customer: CustomerRow | null; onSaved: (name: string, isNew: boolean) => void }) {
  const [state, action, pending] = useActionState(saveCustomer, undefined);
  const [name, setName] = useState(customer?.name ?? "");
  const e = state?.fieldErrors ?? {};

  useEffect(() => {
    if (state?.ok) onSaved(name, !customer);
  }, [state, name, customer, onSaved]);

  return (
    <form onSubmit={keepValues(action)} className="space-y-5" noValidate>
      {customer && <input type="hidden" name="id" value={customer.id} />}

      <div className="flex items-center gap-4 rounded-2xl bg-mist/70 p-4">
        <Avatar name={name || "New customer"} size="size-12" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{name || "New customer"}</p>
          <p className="text-xs text-ink-soft">
            {customer ? `${customer.orders} ${customer.orders === 1 ? "order" : "orders"} · ${inr(customer.spent)} spent` : "Not saved yet"}
          </p>
        </div>
      </div>

      <Field label="Full name" error={e.name}>
        {(p) => <input {...p} name="name" defaultValue={customer?.name} onChange={(ev) => setName(ev.target.value)} autoComplete="off" maxLength={80} className={inputCls} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" error={e.email}>
          {(p) => <input {...p} name="email" type="email" defaultValue={customer?.email} autoComplete="off" maxLength={120} placeholder="name@example.com" className={inputCls} />}
        </Field>
        <Field label="Phone" error={e.phone}>
          {(p) => <input {...p} name="phone" type="tel" defaultValue={customer?.phone} autoComplete="off" maxLength={30} placeholder="+91 98765 43210" className={inputCls} />}
        </Field>
      </div>
      <Field label="City">
        {(p) => <input {...p} name="city" defaultValue={customer?.city} autoComplete="off" maxLength={60} placeholder="Hyderabad" className={inputCls} />}
      </Field>
      {customer?.address && (
        <div className="rounded-xl border border-ink/[0.08] px-3.5 py-3 text-sm">
          <p className="flex items-center gap-2 text-xs font-medium text-ink-soft">
            <Icon name="pin" className="size-4" /> Delivery address from their last website order
          </p>
          <p className="mt-1 text-ink">{customer.address}</p>
        </div>
      )}
      <Field label="Notes" hint="Optional. Only you see this, for example their favourite scent.">
        {(p) => <textarea {...p} name="notes" defaultValue={customer?.notes} maxLength={500} rows={3} className={`${inputCls} resize-y`} />}
      </Field>
      {state?.error && !Object.keys(e).length && (
        <p role="alert" className="rounded-xl bg-[#c0392b]/8 px-3.5 py-2.5 text-sm text-[#a93226]">
          {state.error}
        </p>
      )}
      <Button type="submit" busy={pending} className="w-full py-3">
        {pending ? "Saving…" : customer ? "Save changes" : "Add customer"}
      </Button>
    </form>
  );
}
