import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-[787px] space-y-6">
      <span className="sr-only">Loading settings</span>
      <Skeleton className="h-96 w-full rounded-3xl" />
      <Skeleton className="h-48 w-full rounded-3xl" />
    </div>
  )
}
