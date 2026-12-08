import Link from "next/link"
import { Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/empty-state"

/** Honest placeholder: pool and vault balances and strategies are not backed by real data yet, so none are shown. */
export default function TreasuryPage() {
  return (
    <EmptyState
      icon={Lock}
      className="py-24"
      title="Treasury isn't available yet"
      description="Allocating funds to earn yield isn't switched on for your account. Nothing has been taken from your balance, and there are no balances to show here yet."
      action={
        <Button asChild variant="outline" className="min-h-11 rounded-full px-6">
          <Link href="/dashboard">Back to overview</Link>
        </Button>
      }
    />
  )
}
