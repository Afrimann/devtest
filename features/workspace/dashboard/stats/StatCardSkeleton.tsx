export function StatCardSkeleton() {
  return (
    <div className="rounded-lg border bg-white p-4 sm:p-5" style={{ borderColor: "#F0F0F0" }}>
      <div className="flex items-start justify-between">
        <div className="h-2.5 w-20 animate-pulse rounded bg-gray-100" />
        <div className="h-[25px] w-[25px] animate-pulse rounded-xl bg-gray-100" />
      </div>

      <div className="mb-2 mt-3 h-7 w-16 animate-pulse rounded bg-gray-100" />
      <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
    </div>
  );
}
