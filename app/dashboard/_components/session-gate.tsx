"use client"

import type { ReactNode } from "react"
import { LogOut, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { truncateMiddle } from "@/lib/format"
import type { DashboardSession } from "../_hooks/use-dashboard-session"

interface SessionGateProps {
  session: DashboardSession
  onConnectWallet: () => void
  onSignOut: () => void
  children: ReactNode
}

function GateMessage({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div role="alert" className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-foreground">
          <Wallet className="size-6" aria-hidden />
        </div>
        <h1 className="font-display text-xl font-medium text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
      </div>
    </div>
  )
}

/**
 * Wallet gate for the dashboard. Sign-in and session validity are handled by the app-wide AuthGate. An
 * email sign-in passes this to view; a wallet sign-in, and any screen that moves money, needs the wallet.
 */
export function SessionGate({ session, onConnectWallet, onSignOut, children }: SessionGateProps) {
  const { status, merchant, walletAddress } = session

  if (status === "ready") return <>{children}</>

  if (status === "needs-wallet") {
    return (
      <GateMessage
        title="Connect your wallet"
        description="Your wallet confirms it's you before we show balances or let you move money."
      >
        <Button className="min-h-11" onClick={onConnectWallet}>
          Connect wallet
        </Button>
      </GateMessage>
    )
  }

  if (status === "wallet-mismatch") {
    return (
      <GateMessage
        title="This isn't your merchant wallet"
        description={`The connected wallet${walletAddress ? ` (${truncateMiddle(walletAddress)})` : ""} doesn't match the one registered${merchant ? ` for ${merchant.businessName ?? "this account"}` : ""}. Switch wallets, or sign out and start again.`}
      >
        <Button className="min-h-11" onClick={onConnectWallet}>
          Switch wallet
        </Button>
        <Button variant="outline" className="min-h-11" onClick={onSignOut}>
          <LogOut className="mr-2 size-4" aria-hidden />
          Sign out
        </Button>
      </GateMessage>
    )
  }

  return (
    <div role="status" aria-busy="true" className="space-y-6 py-4">
      <span className="sr-only">Checking your wallet…</span>
      <Skeleton className="h-12 w-64" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-[20px]" />
        ))}
      </div>
      <Skeleton className="h-28 w-full" />
    </div>
  )
}
