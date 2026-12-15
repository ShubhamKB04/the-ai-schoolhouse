function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
      <div className="h-3 w-20 rounded bg-amber-100 dark:bg-stone-700" />
      <div className="mt-3 h-6 w-16 rounded bg-amber-100 dark:bg-stone-700" />
    </div>
  )
}

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
      <div className="h-4 w-3/4 rounded bg-amber-100 dark:bg-stone-700" />
      <div className="mt-2 h-3 w-1/2 rounded bg-amber-100 dark:bg-stone-700" />
      <div className="mt-4 h-3 w-full rounded bg-amber-100 dark:bg-stone-700" />
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 motion-safe:animate-pulse motion-reduce:animate-none"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading your dashboard...</span>

      <div className="space-y-2">
        <div className="h-7 w-56 rounded bg-amber-100 dark:bg-stone-700" />
        <div className="h-4 w-72 rounded bg-amber-100 dark:bg-stone-700" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      <div className="space-y-3">
        <div className="h-5 w-40 rounded bg-amber-100 dark:bg-stone-700" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="h-5 w-32 rounded bg-amber-100 dark:bg-stone-700" />
          {Array.from({ length: 2 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="space-y-3">
          <div className="h-5 w-32 rounded bg-amber-100 dark:bg-stone-700" />
          {Array.from({ length: 2 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default DashboardSkeleton