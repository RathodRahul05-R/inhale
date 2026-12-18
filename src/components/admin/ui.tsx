"use client";

import { startTransition, useEffect, useId, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";

export { inr, shortDate } from "@/lib/admin/format";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------- icons (one stroke set for the whole panel) ---------- */

const paths = {
  home: "M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z",
  box: "M12 3 20 7.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2.5 20a6.5 6.5 0 0 1 13 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 3.5 6",
  card: "M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM3 10h18M7 15h4",
  rupee: "M7 5h10M7 9h10M7 5c5 0 7 1.5 7 4s-2.5 4-7 4l7 6",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  logout: "M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10",
  plus: "M12 5v14M5 12h14",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  image: "M4 5h16v14H4zM4 15l4.5-4.5L13 15l3-3 4 4M15.5 9.5h.01",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3",
  mail: "M3.5 6h17v12h-17zM4 7l8 6 8-6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z",
  chevron: "m9 6 6 6-6 6",
  chevronDown: "m6 9 6 6 6-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  star: "m12 4 2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  note: "M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4",
  alert: "M12 4 21 20H3zM12 10v4M12 17h.01",
  check: "m5 12 4.5 4.5L19 7",
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5", strokeWidth = 1.7 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

/* ---------- surfaces ---------- */

export const cardCls = "rounded-2xl border border-ink/[0.07] bg-white shadow-[0_1px_2px_rgba(16,48,28,.04),0_8px_24px_-18px_rgba(16,48,28,.25)]";

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <section className={`${cardCls} ${className}`}>{children}</section>;
}

export function CardHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-ink-soft">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** a number tile with an icon chip; `feature` is the one dark tile per row */
export function StatCard({
  icon,
  label,
  value,
  sub,
  tone = "mint",
  feature,
}: {
  icon: IconName;
  label: string;
  value: string;
  sub?: React.ReactNode;
  tone?: "mint" | "sun" | "teal" | "sky";
  feature?: boolean;
}) {
  const chip = { mint: "bg-mint/12 text-deep", sun: "bg-sun/35 text-[#5c4d00]", teal: "bg-teal/50 text-deep", sky: "bg-[#4a7fc2]/12 text-[#2d5a94]" }[tone];
  return (
    <div className={feature ? "relative overflow-hidden rounded-2xl bg-ink p-5 text-white shadow-[0_18px_40px_-24px_rgba(16,48,28,.8)]" : `${cardCls} p-5`}>
      {feature && <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-12 size-40 rounded-full bg-sun/10" />}
      <div className="relative flex items-center justify-between">
        <p className={`text-sm font-medium ${feature ? "text-white/70" : "text-ink-soft"}`}>{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${feature ? "bg-sun text-ink" : chip}`}>
          <Icon name={icon} className="size-[18px]" />
        </span>
      </div>
      <p className={`relative mt-4 text-3xl font-semibold tracking-tight tabular-nums ${feature ? "text-white" : "text-ink"}`}>{value}</p>
      {sub && <p className={`relative mt-1.5 text-sm ${feature ? "text-white/60" : "text-ink-soft"}`}>{sub}</p>}
    </div>
  );
}

/* ---------- people ---------- */

const avatarTones = ["bg-mint/15 text-deep", "bg-sun/40 text-[#5c4d00]", "bg-teal/60 text-deep", "bg-[#4a7fc2]/15 text-[#2d5a94]", "bg-[#e0a43c]/20 text-[#7a4f00]"];

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

export function Avatar({ name, size = "size-10" }: { name: string; size?: string }) {
  const tone = avatarTones[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % avatarTones.length];
  return <span className={`grid shrink-0 place-items-center rounded-full text-sm font-semibold ${size} ${tone}`}>{initials(name)}</span>;
}

/* ---------- form fields ---------- */

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const msg = `${id}-msg`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? msg : undefined })}
      {(error || hint) && (
        <p id={msg} className={`mt-1.5 text-xs ${error ? "text-[#c0392b]" : "text-ink-soft"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink/35 focus:border-mint focus:ring-4 focus:ring-mint/15 aria-[invalid=true]:border-[#c0392b] aria-[invalid=true]:ring-[#c0392b]/10";

export function SearchBox({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} className={`${inputCls} pl-10`} />
    </div>
  );
}

/** pill tabs for filtering a list */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  label: string;
}) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 rounded-xl border border-ink/[0.07] bg-white p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-mint ${on ? "text-white" : "text-ink-soft hover:text-ink"}`}
          >
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-lg bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
            <span className="relative flex items-center gap-1.5">
              {o.label}
              {o.count !== undefined && <span className={`text-xs tabular-nums ${on ? "text-white/60" : "text-ink/40"}`}>{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- buttons ---------- */

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "soft"; busy?: boolean; icon?: IconName };

export function Button({ variant = "primary", busy, icon, className = "", children, disabled, ...rest }: BtnProps) {
  const look = {
    primary: "bg-ink text-white hover:bg-deep shadow-[0_6px_16px_-8px_rgba(16,48,28,.7)]",
    soft: "bg-white text-ink border border-ink/12 hover:border-ink/30 hover:bg-mist/40",
    ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
    danger: "bg-[#c0392b] text-white hover:bg-[#a93226]",
  }[variant];
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-[background-color,border-color,color,scale] duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint ${look} ${className}`}
    >
      {busy ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : icon && <Icon name={icon} className="size-[18px]" />}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, tone = "default", className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; tone?: "default" | "danger" }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={`grid size-9 place-items-center rounded-lg transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-mint disabled:opacity-50 ${
        tone === "danger" ? "text-ink/45 hover:bg-[#c0392b]/10 hover:text-[#a93226]" : "text-ink/45 hover:bg-ink/6 hover:text-ink"
      } ${className}`}
    >
      <Icon name={icon} className="size-[18px]" />
    </button>
  );
}

/* ---------- badges ---------- */

const tones = {
  paid: "bg-mint/12 text-deep",
  active: "bg-mint/12 text-deep",
  pending: "bg-sun/35 text-[#5c4d00]",
  failed: "bg-[#c0392b]/10 text-[#a93226]",
  refunded: "bg-[#4a7fc2]/12 text-[#2d5a94]",
  hidden: "bg-ink/8 text-ink-soft",
  sample: "bg-ink/6 text-ink-soft",
  low: "bg-[#e0a43c]/18 text-[#7a4f00]",
  web: "bg-teal/50 text-deep",
} as const;
const dots: Partial<Record<keyof typeof tones, string>> = {
  paid: "bg-mint",
  active: "bg-mint",
  pending: "bg-[#c9a800]",
  failed: "bg-[#c0392b]",
  refunded: "bg-[#4a7fc2]",
  hidden: "bg-ink/35",
  low: "bg-[#e0a43c]",
};

export function Badge({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${tones[tone]}`}>
      {dots[tone] && <span className={`size-1.5 rounded-full ${dots[tone]}`} />}
      {children}
    </span>
  );
}

/* ---------- slide-in panel for add / edit forms ---------- */

export function Drawer({ open, onClose, title, sub, wide, children }: { open: boolean; onClose: () => void; title: string; sub?: string; wide?: boolean; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => panel.current?.querySelector<HTMLElement>("input:not([type=file]), select, textarea")?.focus(), 80);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[300]">
          <motion.div className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-2xl sm:inset-y-3 sm:right-3 sm:rounded-2xl ${wide ? "sm:max-w-[600px]" : "sm:max-w-[480px]"}`}
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ duration: 0.45, ease }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink/[0.07] px-6 py-5">
              <div>
                <h2 id={titleId} className="text-lg font-semibold text-ink">
                  {title}
                </h2>
                {sub && <p className="mt-0.5 text-sm text-ink-soft">{sub}</p>}
              </div>
              <IconButton icon="close" label="Close" onClick={onClose} />
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------- delete with a clear confirmation ---------- */

export function ConfirmDelete({
  what,
  detail,
  onConfirm,
  label = "Delete",
  asIcon,
}: {
  what: string;
  detail?: string;
  onConfirm: () => Promise<unknown>;
  label?: string;
  asIcon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {asIcon ? (
        <IconButton icon="trash" tone="danger" label={`Delete ${what}`} onClick={() => setOpen(true)} />
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#a93226] transition-colors hover:bg-[#c0392b]/10 focus-visible:outline-2 focus-visible:outline-[#c0392b]"
        >
          {label}
        </button>
      )}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[310] grid place-items-center p-6">
            <motion.div className="absolute inset-0 bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !pending && setOpen(false)} />
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease }}
            >
              <span className="grid size-11 place-items-center rounded-xl bg-[#c0392b]/10 text-[#a93226]">
                <Icon name="trash" />
              </span>
              <h2 id={titleId} className="mt-4 text-lg font-semibold text-ink">
                Delete {what}?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{detail ?? "This can't be undone."}</p>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <Button variant="soft" onClick={() => setOpen(false)} disabled={pending} autoFocus>
                  Keep it
                </Button>
                <Button
                  variant="danger"
                  busy={pending}
                  onClick={() =>
                    start(async () => {
                      await onConfirm();
                      setOpen(false);
                    })
                  }
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- page header and empty state ---------- */

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink-soft">{sub}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function Empty({ icon = "box", title, text, action }: { icon?: IconName; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink/15 bg-white/70 px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-mist text-deep">
        <Icon name={icon} />
      </span>
      <p className="mt-4 text-base font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** a quick confirmation line that fades out, e.g. "Product saved" */
export function useFlash() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  const node = (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[320] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-xl"
          >
            <span className="grid size-5 place-items-center rounded-full bg-sun text-ink">
              <Icon name="check" className="size-3" strokeWidth={3} />
            </span>
            {msg}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
  return [node, setMsg] as const;
}

/**
 * Submit a form to a server action without React's automatic form reset,
 * so typed values stay put when the server sends back an error.
 */
export function keepValues(action: (data: FormData) => void, prepare?: (data: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    prepare?.(data);
    startTransition(() => action(data));
  };
}
