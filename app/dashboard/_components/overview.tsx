"use client"

import Link from "next/link"
import { Clock, Lock, Plus, Wallet } from "lucide-react"
import { AnimatedNumber } from "@/components/motion/animated-number"
import { Stagger, StaggerItem } from "@/components/motion/stagger"
import { Button } from "@/components/ui/button"
import { formatUsd } from "@/lib/format"
import { useInvoices } from "../_hooks/use-invoices"
import { usePendingSettlement } from "../_hooks/use-pending-settlement"
import { useDashboard } from "./dashboard-context"
import { RecentPayments } from "./recent-payments"
import { StatCard } from "./stat-card"
import { VerificationBanner } from "./tier-banner"

const money = (value: number) => formatUsd(value)

export function Overview() {
  const { session, balance, kyc, setWalletModalOpen } = useDashboard()
  const invoices = useInvoices()
  const pending = usePendingSettlement()
  const openWalletModal = () => setWalletModalOpen(true)
  const walletPrompt = {
    disconnected: {
      message: "Connect your wallet to see your balance.",
      actionLabel: "Connect wallet",
      onAction: openWalletModal,
    },
    mismatch: {
      message: "This wallet isn't the one registered to your account.",
      actionLabel: "Switch wallet",
      onAction: openWalletModal,
    },
    checking: undefined,
    connected: undefined,
  }[session.wallet]

  return (
    <div className="space-y-6">
      <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6" stagger={0.05}>
        <StaggerItem>
          <StatCard
            label="Available balance"
            icon={Wallet}
            isLoading={session.wallet === "checking" || (balance.isLoading && balance.usdc === null)}
            prompt={walletPrompt}
            error={balance.error}
            onRetry={() => void balance.refetch()}
            value={<AnimatedNumber value={balance.usdc ?? 0} format={money} />}
            caption="Ready to withdraw"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Pending settlement"
            icon={Clock}
            isLoading={pending.isLoading}
            error={pending.error}
            onRetry={() => void pending.refetch()}
            value={<AnimatedNumber value={pending.total} format={money} />}
            caption={pending.count > 0 ? "Being converted" : "Nothing in progress"}
          />
        </StaggerItem>
        <StaggerItem className="col-span-2 md:col-span-1">
          <StatCard
            label="Treasury"
            icon={Lock}
            value="$0.00"
            caption="No funds allocated yet"
          />
        </StaggerItem>
      </Stagger>

      <div className="flex gap-4 md:hidden">
        <Button asChild className="min-h-14 flex-1 rounded-full">
          <Link href="/dashboard/payments/new">
            <Plus className="size-[18px]" aria-hidden />
            Create Payment
          </Link>
        </Button>
        <Button asChild className="min-h-14 flex-1 rounded-full">
          <Link href="/dashboard/treasury">
            <Lock className="size-[18px]" aria-hidden />
            Allocate Funds
          </Link>
        </Button>
      </div>

      {!kyc.isLoading && !kyc.error && <VerificationBanner verified={kyc.status === "verified"} />}

      <RecentPayments invoices={invoices} />
    </div>
  )
}
