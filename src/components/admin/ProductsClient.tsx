"use client";

import { useActionState, useCallback, useDeferredValue, useEffect, useState, useTransition } from "react";
import { deleteProduct, saveProduct, setProductStatus } from "@/lib/admin/actions";
import type { Product } from "@/lib/admin/types";
import ProductThumb from "./ProductThumb";
import PhotoUploader, { appendPhotos, type Photo } from "./PhotoUploader";
import { Badge, Button, cardCls, ConfirmDelete, Drawer, Empty, Field, Icon, IconButton, inputCls, inr, keepValues, PageHead, SearchBox, Segmented, useFlash } from "./ui";

type View = "all" | "active" | "hidden";

export default function ProductsClient({ products }: { products: Product[] }) {
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [view, setView] = useState<View>("all");
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim().toLowerCase());
  const [flash, setFlash] = useFlash();
  const close = useCallback(() => setEditing(null), []);

  // opened from the dashboard's "Add product" (?new=1): open the form, then drop the flag so a refresh doesn't reopen it
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") !== "1") return;
    setEditing("new");
    window.history.replaceState(null, "", "/admin/products");
  }, []);

  const live = products.filter((p) => p.status === "active").length;
  const jars = products.reduce((n, p) => n + p.stock, 0);
  const shown = products
    .filter((p) => view === "all" || p.status === view)
    .filter((p) => !query || `${p.name} ${p.notes} ${p.description}`.toLowerCase().includes(query));

  return (
    <div className="space-y-6">
      <PageHead
        title="Products"
        sub={`${products.length} ${products.length === 1 ? "product" : "products"} · ${live} live on the shop · ${jars.toLocaleString("en-IN")} jars in stock`}
        action={
          <Button icon="plus" onClick={() => setEditing("new")}>
            Add product
          </Button>
        }
      />

      {products.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Segmented
            label="Show products"
            value={view}
            onChange={setView}
            options={[
              { value: "all", label: "All", count: products.length },
              { value: "active", label: "Live", count: live },
              { value: "hidden", label: "Hidden", count: products.length - live },
            ]}
          />
          <SearchBox value={q} onChange={setQ} placeholder="Search products" label="Search products" />
        </div>
      )}

      {products.length === 0 ? (
        <Empty
          title="No products yet"
          text="Add your first scent with a few photos. It shows on the shop as soon as you save it as live."
          action={
            <Button icon="plus" onClick={() => setEditing("new")}>
              Add product
            </Button>
          }
        />
      ) : shown.length === 0 ? (
        <Empty icon="search" title="No matching products" text="Try another word, or switch the filter back to All." />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => (
            <ProductCard key={p.id} p={p} onEdit={() => setEditing(p)} onDeleted={() => setFlash(`${p.name} deleted`)} onToggled={(on) => setFlash(on ? `${p.name} is live on the shop` : `${p.name} is hidden from the shop`)} />
          ))}
        </ul>
      )}

      <Drawer
        wide
        open={editing !== null}
        onClose={close}
        title={editing === "new" ? "Add product" : `Edit ${editing?.name ?? ""}`}
        sub={editing === "new" ? "Photos, details, price and stock" : "Changes show on the shop as soon as you save"}
      >
        {editing !== null && (
          <ProductForm
            key={editing === "new" ? "new" : editing.id}
            product={editing === "new" ? null : editing}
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

function ProductCard({ p, onEdit, onDeleted, onToggled }: { p: Product; onEdit: () => void; onDeleted: () => void; onToggled: (on: boolean) => void }) {
  const [pending, start] = useTransition();
  const live = p.status === "active";
  const photos = p.images?.length ?? 0;
  const low = p.stock > 0 && p.stock <= 20;

  return (
    <li className={`${cardCls} group flex flex-col overflow-hidden transition-shadow duration-300 hover:shadow-[0_1px_2px_rgba(16,48,28,.04),0_18px_40px_-20px_rgba(16,48,28,.35)]`}>
      <button type="button" onClick={onEdit} className="relative block aspect-[4/3] overflow-hidden bg-mist text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mint" aria-label={`Edit ${p.name}`}>
        <ProductThumb
          image={p.images?.[0]}
          cap={p.cap}
          body={p.body}
          swatch={p.swatch}
          name={p.name}
          className={`size-full transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-[1.03] ${live ? "" : "opacity-60 grayscale-[40%]"}`}
        />
        <span className="absolute left-3 top-3">
          <Badge tone={live ? "active" : "hidden"}>{live ? "Live" : "Hidden"}</Badge>
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-2 py-1 text-xs font-medium text-ink shadow-sm backdrop-blur">
          <Icon name="image" className="size-3.5" />
          {photos ? `${photos} ${photos === 1 ? "photo" : "photos"}` : "No photos yet"}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-ink">{p.name}</h2>
            <p className="mt-0.5 truncate text-sm text-ink-soft">{p.notes.replace(/ · /g, ", ")}</p>
          </div>
          <p className="shrink-0 text-lg font-semibold tabular-nums text-ink">{inr(p.price)}</p>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-soft">Stock</span>
            <span className={`font-semibold tabular-nums ${p.stock === 0 ? "text-[#a93226]" : low ? "text-[#8a5a00]" : "text-ink"}`}>
              {p.stock === 0 ? "Sold out" : `${p.stock} jars${low ? " · running low" : ""}`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
            <div
              className={`h-full rounded-full ${p.stock === 0 ? "bg-[#c0392b]" : low ? "bg-[#e0a43c]" : "bg-mint"}`}
              style={{ width: `${Math.min(100, (p.stock / 120) * 100)}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-ink/[0.06] pt-4">
          <span className="flex items-center gap-2.5 text-sm text-ink-soft">
            <button
              role="switch"
              aria-checked={live}
              aria-label={`Show ${p.name} on the shop`}
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await setProductStatus(p.id, live ? "hidden" : "active");
                  onToggled(!live);
                })
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint disabled:opacity-60 ${live ? "bg-mint" : "bg-ink/20"}`}
            >
              <span className={`absolute left-0 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[var(--ease-soft)] ${live ? "translate-x-[22px]" : "translate-x-0.5"}`} />
            </button>
            On shop
          </span>
          <div className="flex items-center gap-0.5">
            <IconButton icon="edit" label={`Edit ${p.name}`} onClick={onEdit} />
            <ConfirmDelete
              asIcon
              what={p.name}
              detail={`${p.name} and its photos will be removed from the shop and from this list. Past payments keep their record. This can't be undone.`}
              onConfirm={async () => {
                await deleteProduct(p.id);
                onDeleted();
              }}
            />
          </div>
        </div>
      </div>
    </li>
  );
}

const blank = { name: "", notes: "", description: "", price: 179, stock: 0, status: "active", cap: "#3aa82a", body: "#57c335", swatch: "#4cb82e", images: [] as string[] };

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-3">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        {sub && <span className="mt-0.5 block text-xs text-ink-soft">{sub}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

function ProductForm({ product, onSaved }: { product: Product | null; onSaved: (name: string, isNew: boolean) => void }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const start = product ?? blank;
  const [colors, setColors] = useState({ cap: start.cap, body: start.body, swatch: start.swatch });
  const [name, setName] = useState(start.name);
  const [desc, setDesc] = useState(start.description);
  const [photos, setPhotos] = useState<Photo[]>(() => (start.images ?? []).map((url) => ({ key: url, kind: "existing" as const, url })));
  const e = state?.fieldErrors ?? {};

  useEffect(() => {
    if (state?.ok) onSaved(name, !product);
  }, [state, name, product, onSaved]);

  return (
    <form onSubmit={keepValues(action, (data) => appendPhotos(data, photos))} className="space-y-8" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}

      <Section title="Photos" sub="These show on the shop page. Square or upright photos look best.">
        <PhotoUploader photos={photos} onChange={setPhotos} error={e.images} />
      </Section>

      <Section title="Details">
        <Field label="Product name" error={e.name}>
          {(p) => <input {...p} name="name" defaultValue={start.name} onChange={(ev) => setName(ev.target.value)} maxLength={60} placeholder="Night Calm" className={inputCls} />}
        </Field>
        <Field label="Scent notes" error={e.notes} hint="Separate notes with a dot: Holy Basil · Lavender · Plai">
          {(p) => <input {...p} name="notes" defaultValue={start.notes} maxLength={120} placeholder="Holy Basil · Lavender · Plai" className={inputCls} />}
        </Field>
        <Field label="Description" hint={`Optional. Shown under the price on the shop. ${desc.length}/1000`}>
          {(p) => (
            <textarea
              {...p}
              name="description"
              defaultValue={start.description}
              onChange={(ev) => setDesc(ev.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="A softer blend to wind down before bed."
              className={`${inputCls} resize-y`}
            />
          )}
        </Field>
      </Section>

      <Section title="Price and stock">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price per jar (₹)" error={e.price}>
            {(p) => <input {...p} name="price" type="number" inputMode="numeric" min={1} step={1} defaultValue={start.price} className={inputCls} />}
          </Field>
          <Field label="In stock (jars)" error={e.stock}>
            {(p) => <input {...p} name="stock" type="number" inputMode="numeric" min={0} step={1} defaultValue={start.stock} className={inputCls} />}
          </Field>
        </div>
      </Section>

      <Section title="Jar colours" sub="Used for the 3D jar on the shop when the product has no photos, and for its colour dot.">
        <div className="flex items-center gap-4">
          <ProductThumb cap={colors.cap} body={colors.body} swatch={colors.swatch} name="Jar preview" className="size-16 rounded-xl" />
          <div className="grid flex-1 grid-cols-3 gap-2">
            {(
              [
                ["cap", "Cap"],
                ["body", "Body"],
                ["swatch", "Dot"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center gap-2 rounded-xl border border-ink/12 bg-white px-2.5 py-2 text-sm text-ink">
                <input
                  type="color"
                  name={k}
                  value={colors[k]}
                  onChange={(ev) => setColors((c) => ({ ...c, [k]: ev.target.value }))}
                  className="size-6 cursor-pointer rounded-md border-0 bg-transparent p-0"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
        {(e.cap || e.body || e.swatch) && <p className="text-xs text-[#c0392b]">Pick all three colours.</p>}
      </Section>

      <Section title="Visibility">
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["active", "Live", "Shown on the shop"],
              ["hidden", "Hidden", "Saved, not shown"],
            ] as const
          ).map(([v, label, sub]) => (
            <label key={v} className="flex cursor-pointer gap-3 rounded-xl border border-ink/12 bg-white px-3.5 py-3 transition-shadow has-[:checked]:border-mint has-[:checked]:ring-4 has-[:checked]:ring-mint/15">
              <input type="radio" name="status" value={v} defaultChecked={start.status === v} className="mt-0.5 accent-[#2f9e44]" />
              <span>
                <span className="block text-sm font-medium text-ink">{label}</span>
                <span className="block text-xs text-ink-soft">{sub}</span>
              </span>
            </label>
          ))}
        </div>
      </Section>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-[#c0392b]/8 px-3.5 py-2.5 text-sm text-[#a93226]">
          {state.error}
        </p>
      )}

      <div className="sticky -bottom-6 -mx-6 border-t border-ink/[0.07] bg-white/95 px-6 py-4 backdrop-blur">
        <Button type="submit" busy={pending} className="w-full py-3">
          {pending ? (photos.some((p) => p.kind === "new") ? "Uploading photos…" : "Saving…") : product ? "Save changes" : "Add product"}
        </Button>
      </div>
    </form>
  );
}
