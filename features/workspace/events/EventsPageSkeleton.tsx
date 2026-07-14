export default function EventsPageSkeleton() {
  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="h-6 w-32 animate-pulse rounded bg-surface-hover" />
        <div className="h-9 w-28 animate-pulse rounded-xl bg-surface-hover" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[74px] animate-pulse rounded-2xl bg-surface-hover" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-2xl bg-surface-hover" />
        ))}
      </div>
    </div>
  )
}
