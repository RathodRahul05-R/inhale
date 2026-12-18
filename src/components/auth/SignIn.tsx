"use client";

import { useActionState, useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { login } from "@/lib/admin/actions";
import { keepValues } from "@/components/admin/ui";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The right half of the Welcome back card.
 * Shoppers: Google sign-in (a demo until Google + Supabase are connected).
 * Owner: email + password, checked on the server, then on to /admin.
 */
export default function SignIn() {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);
  const [googleNote, setGoogleNote] = useState(false);
  const [forgotNote, setForgotNote] = useState(false);
  const fe = state?.fieldErrors ?? {};

  return (
    <div>
      <h1 className="font-display text-4xl text-ink md:text-5xl">Welcome back</h1>
      <p className="mt-2 text-ink-soft">Continue your calm with INHALE.</p>

      {/* shoppers */}
      <div className="mt-7 flex items-start gap-2.5 rounded-2xl border border-teal bg-teal/25 px-4 py-3 text-sm font-medium text-deep">
        <InfoIcon />
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={googleNote ? "note" : "hint"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3, ease: EASE }}
            role={googleNote ? "status" : undefined}
          >
            {googleNote
              ? "Google sign-in is a demo for now. It goes live once Google and Supabase are connected."
              : "Shoppers: sign in with your Google account."}
          </motion.p>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => setGoogleNote(true)}
        className="mt-3 flex w-full items-center justify-center gap-3 rounded-2xl border border-ink/15 bg-white px-4 py-3.5 font-semibold text-ink transition-[border-color,box-shadow,scale] duration-300 hover:border-ink/30 hover:shadow-[0_12px_30px_-18px_rgba(16,48,28,.45)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
      >
        <GoogleMark />
        Continue with Google
      </button>

      {/* owner */}
      <div className="my-7 flex items-center gap-4 text-sm font-semibold text-ink-soft">
        <span className="h-px flex-1 bg-ink/10" />
        Owner login
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <form onSubmit={keepValues(action)} noValidate className="space-y-5">
        <AuthField label="Email address" error={fe.email}>
          {(p) => (
            <IconInput icon={<MailIcon />}>
              <input {...p} name="email" type="email" autoComplete="username" placeholder="name@example.com" className={fieldCls} />
            </IconInput>
          )}
        </AuthField>

        <AuthField
          label="Password"
          error={fe.password}
          action={
            <button
              type="button"
              onClick={() => setForgotNote((v) => !v)}
              aria-expanded={forgotNote}
              className="rounded text-sm font-semibold text-mint underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-mint"
            >
              Forgot password?
            </button>
          }
        >
          {(p) => (
            <IconInput icon={<LockIcon />}>
              <input
                {...p}
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                className={`${fieldCls} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
                className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-mint"
              >
                <EyeIcon off={show} />
              </button>
            </IconInput>
          )}
        </AuthField>

        <AnimatePresence initial={false}>
          {forgotNote && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="overflow-hidden text-sm text-ink-soft"
            >
              Password reset by email arrives with the Supabase connection. Until then, your developer can set a new password for you.
            </motion.p>
          )}
        </AnimatePresence>

        <label className="flex w-fit cursor-pointer items-center gap-3 text-sm text-ink">
          <input type="checkbox" name="remember" defaultChecked className="size-5 cursor-pointer rounded accent-mint" />
          Remember me on this browser
        </label>

        {state?.error && (
          <p role="alert" className="rounded-xl bg-[#c0392b]/8 px-4 py-3 text-sm font-medium text-[#a93226]">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-4 text-lg font-semibold text-mist shadow-[0_18px_40px_-20px_rgba(16,48,28,.8)] transition-[background-color,scale] duration-300 hover:bg-deep active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
        >
          {pending ? "Signing in…" : "Sign in"}
          {!pending && (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
      </form>
    </div>
  );
}

/* ---------- small pieces ---------- */

const fieldCls =
  "w-full rounded-2xl border border-ink/12 bg-mist/60 py-3.5 pl-12 pr-4 text-base text-ink outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink/35 focus:border-mint focus:bg-white focus:ring-4 focus:ring-mint/15 aria-[invalid=true]:border-[#c0392b] aria-[invalid=true]:ring-[#c0392b]/10";

function AuthField({
  label,
  error,
  action,
  children,
}: {
  label: string;
  error?: string;
  action?: React.ReactNode;
  children: (p: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {action}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-err` : undefined })}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-[#a93226]">
          {error}
        </p>
      )}
    </div>
  );
}

function IconInput({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40">{icon}</span>
      {children}
    </div>
  );
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);

const EyeIcon = ({ off }: { off: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

const InfoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} className="mt-px shrink-0">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.5h.01" />
  </svg>
);

/** Google's "G", as its sign-in button guidelines ask */
const GoogleMark = () => (
  <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);
