"use client"

import { createContext, useContext, useMemo, useState, type ReactNode } from "react"
import { useSession } from "@/components/session/session-provider"
import { useDashboardSession, type DashboardSession } from "../_hooks/use-dashboard-session"
import { useMerchantBalance, type MerchantBalance } from "../_hooks/use-merchant-balance"
import { useKycStatus, type KycState } from "../_hooks/use-kyc-status"

interface DashboardContextValue {
  session: DashboardSession
  balance: MerchantBalance
  kyc: KycState
  isWalletModalOpen: boolean
  setWalletModalOpen: (open: boolean) => void
  isAccountModalOpen: boolean
  setAccountModalOpen: (open: boolean) => void
  signOut: () => Promise<void>
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { signOut } = useSession()
  const session = useDashboardSession()
  const ready = session.status === "ready"
  const balance = useMerchantBalance(
    ready && session.wallet === "connected" ? (session.merchant?.walletAddress ?? null) : null,
  )
  const kyc = useKycStatus(ready)
  const [isWalletModalOpen, setWalletModalOpen] = useState(false)
  const [isAccountModalOpen, setAccountModalOpen] = useState(false)

  const value = useMemo(
    () => ({
      session,
      balance,
      kyc,
      isWalletModalOpen,
      setWalletModalOpen,
      isAccountModalOpen,
      setAccountModalOpen,
      signOut,
    }),
    [session, balance, kyc, isWalletModalOpen, isAccountModalOpen, signOut],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}

export function useDashboard(): DashboardContextValue {
  const context = useContext(DashboardContext)
  if (!context) throw new Error("useDashboard must be used inside <DashboardProvider>")
  return context
}
