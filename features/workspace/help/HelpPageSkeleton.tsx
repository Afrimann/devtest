export default function HelpPageSkeleton() {
  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5">
      <div className="h-20 w-full animate-pulse rounded-2xl bg-surface-hover" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-hover" />
        ))}
      </div>
      <div className="h-40 w-full animate-pulse rounded-2xl bg-surface-hover" />
      <div className="h-64 w-full animate-pulse rounded-2xl bg-surface-hover" />
    </div>
  )
}
