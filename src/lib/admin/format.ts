export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
