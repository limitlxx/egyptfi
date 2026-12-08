"use client"

import { useCallback, useEffect, useState } from "react"
import { z } from "zod"
import { AuthManager } from "@/lib/auth-utils"

const withdrawalSchema = z.object({
  amount: z.coerce.number(),
  status: z.string().nullish(),
})

export interface PendingSettlement {
  total: number
  count: number
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

/** Sum of withdrawals still pending, i.e. money that has left the balance but has not landed. */
export function usePendingSettlement(enabled = true): PendingSettlement {
  const [total, setTotal] = useState(0)
  const [count, setCount] = useState(0)
  const [isLoading, setIsLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await AuthManager.makeAuthenticatedRequest("/api/merchants/transactions")
      if (!response.ok) throw new Error("request failed")
      const parsed = z.array(withdrawalSchema).safeParse(await response.json())
      if (!parsed.success) throw new Error("unexpected response")
      const pending = parsed.data.filter((w) => (w.status ?? "").toLowerCase() === "pending")
      setTotal(pending.reduce((sum, w) => sum + (Number.isFinite(w.amount) ? w.amount : 0), 0))
      setCount(pending.length)
    } catch {
      setError("We couldn't load pending settlements.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (enabled) refetch()
  }, [enabled, refetch])

  return { total, count, isLoading, error, refetch }
}
