import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Owner panel — INHALE", template: "%s — INHALE owner panel" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
