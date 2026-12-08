"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Clock, ShieldAlert, ShieldCheck, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/format"
import { ease, duration } from "@/lib/motion"
import {
  describeVerification,
  limitProgress,
  type LimitUsage,
  type VerificationState,
} from "@/lib/verification"

const ICONS: Record<VerificationState, LucideIcon> = {
  verified: ShieldCheck,
  "in-review": Clock,
  "not-started": ShieldAlert,
  rejected: ShieldAlert,
}

interface VerificationBannerProps {
  status: string | null
  hasProof: boolean
  tier: number | null
  limit: LimitUsage | null
}

/** The bar fills by scaling (transform only), once. Reduced motion shows it full-width at its final value. */
function UsageBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      <motion.div
        className="h-full w-full origin-left rounded-full bg-warning"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: percent / 100 }}
        transition={{ duration: duration.slow, ease }}
      />
    </div>
  )
}

/**
 * Figma: "Tier 2 - $2,000.00 remaining this cycle" with a usage bar. The backend does not send a tier or a limit
 * yet, so without them this states what is known (verified, in review, not started) and offers the one verification
 * flow that exists. When both arrive, the Figma version appears with no code change.
 */
export function VerificationBanner({ status, hasProof, tier, limit }: VerificationBannerProps) {
  const progress = tier !== null && limit ? limitProgress(limit) : null

  if (tier !== null && limit && progress) {
    const currency = limit.currency
    return (
      <section aria-labelledby="verification-heading" className="rounded-3xl bg-surface p-6 md:p-8">
        <h2 id="verification-heading" className="font-display text-xl font-medium text-foreground md:text-2xl">
          Tier {tier} — {formatMoney(progress.remaining, currency)} remaining this cycle
        </h2>
        <UsageBar percent={progress.percentUsed} label="Share of this cycle's limit used" />
        <p className="mt-4 text-base text-muted-foreground">
          {formatMoney(limit.used, currency)} of {formatMoney(limit.total, currency)} used
        </p>
      </section>
    )
  }

  const summary = describeVerification(status, hasProof)
  const Icon = ICONS[summary.state]
  const canStart = summary.state === "not-started" || summary.state === "rejected"

  return (
    <section
      aria-labelledby="verification-heading"
      className="flex flex-col gap-6 rounded-3xl bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-8"
    >
      <div className="flex items-start gap-4">
        <Icon
          className={summary.state === "verified" ? "mt-1 size-6 shrink-0 text-success" : "mt-1 size-6 shrink-0 text-muted-foreground"}
          aria-hidden
        />
        <div>
          <h2 id="verification-heading" className="font-display text-xl font-medium text-foreground md:text-2xl">
            {summary.title}
            {tier !== null && <span className="ml-2 text-base font-normal text-muted-foreground">Tier {tier}</span>}
          </h2>
          <p className="mt-1.5 text-base text-muted-foreground">{summary.summary}</p>
        </div>
      </div>
      {canStart && (
        <Button asChild className="h-14 shrink-0 rounded-full px-8">
          <Link href="/kyc">{summary.state === "rejected" ? "Start again" : "Start verification"}</Link>
        </Button>
      )}
    </section>
  )
}
