export function ShopSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)]" aria-hidden>
      <div className="hidden space-y-3 rounded-2xl border border-hairline bg-card/60 p-5 lg:block">
        {Array.from({ length: 7 }).map((_, index) => (
          <div key={index} className="skeleton h-6 rounded-md" />
        ))}
      </div>
      <div>
        <div className="skeleton mb-6 h-10 w-56 rounded-lg" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-hairline bg-card">
              <div className="skeleton aspect-[4/5]" />
              <div className="space-y-2 p-4">
                <div className="skeleton h-3 w-14 rounded" />
                <div className="skeleton h-5 w-3/4 rounded" />
                <div className="skeleton h-4 w-1/3 rounded" />
                <div className="skeleton h-9 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading products…</span>
    </div>
  );
}
