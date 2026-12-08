import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="space-y-8" role="status" aria-busy="true">
      <span className="sr-only">Loading settlements</span>
      <Skeleton className="h-14 rounded-full md:h-16 md:w-[334px]" />
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}
