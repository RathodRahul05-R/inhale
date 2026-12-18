import type { Metadata } from "next";
import Image from "next/image";
import SignIn from "@/components/auth/SignIn";

export const metadata: Metadata = { title: "Sign in — INHALE", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="bg-mist px-3 pb-16 pt-24 md:px-6 md:pt-28">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_90px_-50px_rgba(16,48,28,.55)] lg:grid-cols-[1fr_1.05fr]">
        {/* brand side */}
        <section className="relative flex flex-col overflow-hidden bg-deep p-7 text-mist md:p-10 lg:min-h-[44rem]">
          {/* a quiet sun behind the copy, the brand's one warm note */}
          <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-sun/15" />
          <span aria-hidden className="pointer-events-none absolute -bottom-40 -left-32 size-96 rounded-full bg-mint/25" />

          <div className="relative flex flex-wrap items-center gap-3">
            <span className="grid size-16 place-items-center rounded-2xl bg-white shadow-[0_12px_30px_-14px_rgba(0,0,0,.5)] md:size-20">
              <Image src="/logo-cat.webp" alt="INHALE" width={64} height={49} priority className="w-11 md:w-14" />
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-sun">
                <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
              </svg>
              Welcome back
            </span>
          </div>

          <h2 className="relative mt-6 max-w-md text-balance font-display text-4xl leading-[1.05] text-white md:mt-10 md:text-6xl md:leading-[1.02]">
            Breathe in. Pick up where you left off.
          </h2>
          <p className="relative mt-3 max-w-md text-pretty text-mist/80 md:mt-5 md:text-lg">
            Sign in to follow your orders and reorder the scent that keeps you steady.
          </p>

          <div className="relative mt-10 hidden items-center gap-4 rounded-2xl md:flex border border-white/15 bg-white/[0.07] p-4 lg:mt-auto">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-sun">
              <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <div>
              <p className="font-semibold text-white">Private sign-in</p>
              <p className="text-sm text-mist/70">Google never shares your password with us.</p>
            </div>
          </div>
        </section>

        {/* sign-in side */}
        <section className="p-7 md:p-12 lg:px-14 lg:py-16">
          <div className="mx-auto max-w-lg">
            <SignIn />
          </div>
        </section>
      </div>
    </div>
  );
}
