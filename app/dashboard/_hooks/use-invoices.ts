"use client"

import { useCallback, useEffect, useState } from "react"
import { z } from "zod"
import { apiRequest } from "@/lib/api-client"

const invoiceSchema = z.object({
  ref: z.string(),
  amount: z.coerce.number(),
  currency: z.string().nullish(),
  description: z.string().nullish(),
  tokenPaid: z.union([z.string(), z.number()]).nullish(),
  chain: z.string().nullish(),
  status: z.string().nullish(),
  txHash: z.string().nullish(),
  date: z.string().nullish(),
  hostedUrl: z.string().nullish(),
})

const LOAD_ERROR = "We couldn't load your payments."

export type DashboardInvoice = z.infer<typeof invoiceSchema>

export interface InvoicesState {
  data: DashboardInvoice[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

/** The merchant's payment links (invoices), newest first. */
export function useInvoices(enabled = true): InvoicesState {
  const [data, setData] = useState<DashboardInvoice[]>([])
  const [isLoading, setIsLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    const result = await apiRequest<unknown>("/api/merchants/invoices", {}, LOAD_ERROR)
    const parsed = result.error === undefined ? z.array(invoiceSchema).safeParse(result.data) : null
    if (parsed?.success) setData(parsed.data)
    else setError(LOAD_ERROR)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (enabled) refetch()
  }, [enabled, refetch])

  return { data, isLoading, error, refetch }
}
