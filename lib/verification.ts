export type VerificationState = "verified" | "in-review" | "not-started" | "rejected"

export interface VerificationSummary {
  state: VerificationState
  title: string
  summary: string
}

/**
 * What the backend can tell us today: a status and whether a proof was ever submitted. The database default for
 * the status is "pending", so "pending" alone means nothing has been sent; it is only "in review" once a proof exists.
 */
export function describeVerification(status: string | null | undefined, hasProof: boolean): VerificationSummary {
  const value = (status ?? "").trim().toLowerCase()

  if (value === "verified") {
    return { state: "verified", title: "Your account is verified", summary: "You can use everything your account allows." }
  }
  if (value === "rejected" || value === "failed") {
    return {
      state: "rejected",
      title: "We couldn't verify your documents",
      summary: "Start again with clear, current documents.",
    }
  }
  if (value === "pending" && hasProof) {
    return {
      state: "in-review",
      title: "Your documents are in review",
      summary: "We'll update this page when the review is done. You don't need to send anything again.",
    }
  }
  return {
    state: "not-started",
    title: "Verify your account",
    summary: "You'll need a government ID and proof of address. It takes a few minutes.",
  }
}

export interface Tier {
  level: 0 | 1 | 2 | 3 | 4
  title: string
  capacity: string
  /** What the tier asks for, as designed. Null where the design shows none, so the screen says so and invents nothing. */
  requirements: readonly string[] | null
}

export const TIERS: readonly Tier[] = [
  { level: 0, title: "Basic account", capacity: "Very limited access", requirements: null },
  { level: 1, title: "Basic identity", capacity: "Lower transaction capacity", requirements: null },
  {
    level: 2,
    title: "Enhanced identity & address",
    capacity: "Lower transaction capacity",
    requirements: ["Full name", "Selfie/liveness verification"],
  },
  {
    level: 3,
    title: "Advanced verification",
    capacity: "Higher capacity",
    requirements: [
      "Additional identity information",
      "Address supporting documentation",
      "Enhanced verification review",
    ],
  },
  { level: 4, title: "Business / KYB", capacity: "Highest approved capacity", requirements: null },
]

export interface LimitUsage {
  used: number
  total: number
  currency?: string | null
}

export interface LimitProgress {
  remaining: number
  /** 0 to 100, for the bar. */
  percentUsed: number
}

/** Remaining allowance and bar fill for a per-cycle limit. Null when the numbers cannot describe a limit. */
export function limitProgress(limit: LimitUsage): LimitProgress | null {
  const { used, total } = limit
  if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0 || used < 0) return null
  const remaining = Math.max(total - used, 0)
  const percentUsed = Math.min(Math.max((used / total) * 100, 0), 100)
  return { remaining, percentUsed }
}
