export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-xl border border-sage-border bg-ivory-card p-6 shadow-sm"
        >
          <div className="h-4 w-24 rounded bg-sage" />
          <div className="mt-4 h-6 w-3/4 rounded bg-sage" />
          <div className="mt-3 space-y-2">
            <div className="h-3.5 w-full rounded bg-ivory-alt" />
            <div className="h-3.5 w-5/6 rounded bg-ivory-alt" />
          </div>
          <div className="mt-6 h-8 w-28 rounded bg-sage" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-32 rounded bg-sage" />
        <div className="h-10 w-2/3 rounded bg-sage" />
        <div className="h-5 w-1/2 rounded bg-ivory-alt" />
        <div className="pt-6">
          <CardSkeleton count={3} />
        </div>
      </div>
    </div>
  );
}
