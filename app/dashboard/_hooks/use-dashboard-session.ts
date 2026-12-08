"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { useAccount } from "@starknet-react/core"
import { useSession, type MerchantSession } from "@/components/session/session-provider"
import {
  dashboardAccess,
  ownsVerifiedEmail,
  walletLink,
  type DashboardAccess,
  type WalletLink,
} from "@/lib/dashboard-access"

export type { MerchantSession }

export interface DashboardSession {
  status: DashboardAccess
  merchant: MerchantSession | null
  /** The connected wallet, which an email sign-in may not have. Use `merchant.walletAddress` for balances. */
  walletAddress: string | null
  wallet: WalletLink
}

/** The old dashboard is where withdrawals still live, so it keeps asking for the wallet. */
const WALLET_ONLY_PREFIX = "/dashboard/legacy"

/**
 * Access check for the dashboard. Who the merchant is, and whether their session is valid, is the
 * app-wide gate's job (components/session); by the time this runs a verified merchant exists.
 */
export function useDashboardSession(): DashboardSession {
  const { merchant } = useSession()
  const pathname = usePathname()
  const { isLoaded, user } = useUser()
  const { address, status: walletStatus } = useAccount()
  const [settled, setSettled] = useState(false)

  const walletSettling = walletStatus === "connecting" || walletStatus === "reconnecting"

  useEffect(() => {
    if (!walletSettling) setSettled(true)
  }, [walletSettling])

  const walletState = {
    registeredWallet: merchant?.walletAddress ?? null,
    connectedWallet: address ?? null,
    isWalletSettling: !settled || walletSettling,
  }

  const status = dashboardAccess({
    ...walletState,
    ownsMerchantEmail: !isLoaded ? null : !!merchant && ownsVerifiedEmail(user?.emailAddresses ?? [], merchant.businessEmail),
    requiresWallet: pathname.startsWith(WALLET_ONLY_PREFIX),
  })

  return { status, merchant, walletAddress: address ?? null, wallet: walletLink(walletState) }
}
