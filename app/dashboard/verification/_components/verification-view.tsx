"use client"

import { ShieldAlert } from "lucide-react"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboard } from "../../_components/dashboard-context"
import { TierList } from "./tier-list"
import { VerificationBanner } from "./verification-banner"

export function VerificationSkeleton() {
  return (
    <div className="space-y-8" role="status" aria-busy="true">
      <span className="sr-only">Loading verification</span>
      <Skeleton className="h-36 w-full rounded-3xl" />
      <Skeleton className="h-96 w-full rounded-3xl" />
    </div>
  )
}

/** Verification status and the tier ladder, from the shared KYC state the dashboard already loads. */
export function VerificationView() {
  const { kyc } = useDashboard()

  if (kyc.isLoading) return <VerificationSkeleton />

  if (kyc.error) {
    return (
      <EmptyState
        icon={ShieldAlert}
        className="py-24"
        title="We couldn't check your verification"
        description="Your account is unchanged. Check your connection and try again."
        action={
          <Button className="min-h-11 rounded-full px-6" onClick={() => void kyc.refetch()}>
            Try again
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <VerificationBanner status={kyc.status} hasProof={kyc.hasProof} tier={kyc.tier} limit={kyc.limit} />
      <TierList currentTier={kyc.tier} />
    </div>
  )
}
