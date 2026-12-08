import { Skeleton } from "@/components/ui/skeleton"

/** Matches the loaded layout: toolbar row, then table rows. Used by `loading.tsx` and the Suspense fallback. */
export function PaymentsSkeleton() {
  return (
    <div className="space-y-8" role="status" aria-busy="true">
      <span className="sr-only">Loading payments</span>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-3 md:gap-5">
          <Skeleton className="h-14 flex-1 rounded-full md:h-16 md:w-[334px] md:flex-none" />
          <Skeleton className="h-14 w-28 rounded-full md:h-16" />
        </div>
        <Skeleton className="h-14 rounded-full md:h-16 md:w-60" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}
