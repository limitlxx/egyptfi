import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading integration</span>
      <Skeleton className="h-64 w-full rounded-3xl" />
    </div>
  )
}
