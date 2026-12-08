"use client"

import Link from "next/link"
import { TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/empty-state"

export default function VerificationError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      className="py-24"
      title="We couldn't show your verification"
      description="Your account is unchanged. Try again, or go back to the overview."
      action={
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button className="min-h-11 rounded-full px-6" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="outline" className="min-h-11 rounded-full px-6">
            <Link href="/dashboard">Back to overview</Link>
          </Button>
        </div>
      }
    />
  )
}
