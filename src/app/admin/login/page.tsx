import { redirect } from "next/navigation";

// the owner now signs in on the shared Welcome back page
export default function OldLoginPage() {
  redirect("/login");
}
