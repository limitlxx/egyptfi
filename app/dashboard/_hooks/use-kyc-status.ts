"use client"

import { useCallback, useEffect, useState } from "react"
import { z } from "zod"
import type { LimitUsage } from "@/lib/verification"

const kycSchema = z.object({
  kycStatus: z.string().nullish(),
  proofHash: z.string().nullish(),
  /** Not sent by the backend yet. When it is, the Verification screen shows the tier and limit with no further change. */
  tier: z.number().int().min(0).max(4).nullish(),
  limit: z
    .object({ used: z.coerce.number(), total: z.coerce.number(), currency: z.string().nullish() })
    .nullish(),
})

export interface KycState {
  status: string | null
  /** True once a proof has been submitted (the status default is "pending", so the status alone cannot say). */
  hasProof: boolean
  /** Present only when the backend reports tiers. */
  tier: number | null
  /** Present only when the backend reports a per-cycle limit. */
  limit: LimitUsage | null
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const LOAD_ERROR = "We couldn't check your verification status."

/** Current KYC status, plus tier and limit if the backend ever sends them. */
export function useKycStatus(enabled = true): KycState {
  const [status, setStatus] = useState<string | null>(null)
  const [hasProof, setHasProof] = useState(false)
  const [tier, setTier] = useState<number | null>(null)
  const [limit, setLimit] = useState<LimitUsage | null>(null)
  const [isLoading, setIsLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/merchants/kyc/submit", { method: "GET" })
      if (!response.ok) throw new Error("request failed")
      const parsed = kycSchema.safeParse(await response.json())
      if (!parsed.success) throw new Error("unexpected response")
      setStatus(parsed.data.kycStatus ?? null)
      setHasProof(!!parsed.data.proofHash)
      setTier(parsed.data.tier ?? null)
      setLimit(parsed.data.limit ?? null)
    } catch {
      setError(LOAD_ERROR)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (enabled) void refetch()
  }, [enabled, refetch])

  return { status, hasProof, tier, limit, isLoading, error, refetch }
}
