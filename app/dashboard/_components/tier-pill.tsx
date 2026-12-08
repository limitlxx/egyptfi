"use client"

import Link from "next/link"
import { ShieldAlert, ShieldCheck } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboard } from "./dashboard-context"

/** Verification state in the top bar. The backend reports verified or not; tiers are not available yet. */
export function TierPill() {
  const { kyc } = useDashboard()

  if (kyc.isLoading) return <Skeleton className="h-11 w-32 rounded-full" />
  if (kyc.error) return null

  const verified = kyc.status === "verified"
  const Icon = verified ? ShieldCheck : ShieldAlert

  return (
    <Link
      href="/dashboard/verification"
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-muted px-5 text-base text-copy-secondary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon className="size-4" aria-hidden />
      {verified ? "Verified" : "Not verified"}
    </Link>
  )
}
