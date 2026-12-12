export default function Loading() {
  return (
    <div className="shell py-6 sm:py-9" aria-hidden>
      <div className="skeleton mb-6 h-4 w-64 rounded" />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="skeleton aspect-square rounded-3xl" />
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="skeleton aspect-square rounded-xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="skeleton h-4 w-32 rounded" />
          <div className="skeleton h-12 w-4/5 rounded-lg" />
          <div className="skeleton h-5 w-48 rounded" />
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton h-20 rounded-lg" />
          <div className="skeleton h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
