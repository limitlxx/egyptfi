import Link from "next/link"
import { CopyButton } from "@/components/copy-button"
import type { MerchantSession } from "@/components/session/session-provider"
import { truncateMiddle } from "@/lib/format"
import { SettingsSection } from "./settings-section"

export function WalletCard({ merchant }: { merchant: MerchantSession }) {
  return (
    <SettingsSection id="wallet" title="Payout wallet" description="The wallet registered to this account. It can't be changed here.">
      <div className="flex items-center gap-2">
        <p className="font-mono text-sm text-foreground">{truncateMiddle(merchant.walletAddress)}</p>
        <CopyButton value={merchant.walletAddress} what="wallet address" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Withdrawals haven&apos;t moved to this design yet.{" "}
        <Link href="/dashboard/legacy?tab=payments" className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4">
          Withdraw on the old dashboard
        </Link>
      </p>
    </SettingsSection>
  )
}
