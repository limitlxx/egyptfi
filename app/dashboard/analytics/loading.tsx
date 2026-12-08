import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="space-y-10">
      <span className="sr-only">Loading analytics</span>
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-[20px]" />
        ))}
      </div>
      <Skeleton className="h-48 w-full rounded-3xl" />
    </div>
  )
}
