"use client"

import { useCallback, useEffect, useState } from "react"
import { useProvider } from "@starknet-react/core"
import ContractMerchantService from "@/services/contractMerchantService"

const USDC_DECIMALS = 6

export interface MerchantBalance {
  usdc: number | null
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

/** On-chain USDC balance of the merchant wallet. Waits until `walletAddress` is known. */
export function useMerchantBalance(walletAddress: string | null): MerchantBalance {
  const { provider } = useProvider()
  const [usdc, setUsdc] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    if (!walletAddress) return
    setIsLoading(true)
    setError(null)
    try {
      const service = new ContractMerchantService(provider)
      const result = await service.getMerchant(walletAddress)
      const raw = result?.merchant?.usdc_balance
      setUsdc(raw ? Number(raw) / 10 ** USDC_DECIMALS : 0)
    } catch {
      setError("We couldn't load your balance.")
    } finally {
      setIsLoading(false)
    }
  }, [provider, walletAddress])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { usdc, isLoading, error, refetch }
}
