import type { Metadata } from "next";
import StoriesClient from "@/components/stories/StoriesClient";

export const metadata: Metadata = { title: "Stories — INHALE" };

export default function StoriesPage() {
  return <StoriesClient />;
}
