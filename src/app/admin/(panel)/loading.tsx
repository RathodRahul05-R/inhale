/** shown inside the panel while a page's data loads, shaped like the page */
export default function Loading() {
  const block = "animate-pulse rounded-2xl border border-ink/[0.05] bg-white";
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-ink/8" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-ink/6" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-[132px] ${block}`} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className={`h-96 ${block}`} />
        <div className={`h-96 ${block}`} />
      </div>
    </div>
  );
}
