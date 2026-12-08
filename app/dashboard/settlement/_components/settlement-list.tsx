import Link from "next/link"
import { HandCoins, SearchX } from "lucide-react"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { PAYMENT_FEE_RATE } from "@/lib/payment-schema"
import type { SettlementRow } from "@/lib/settlement"
import { SettlementCard, settlementColumns } from "./settlement-columns"

interface SettlementListProps {
  rows: readonly SettlementRow[]
  /** True when settled payments exist but the search hid them all. */
  isFilteredOut: boolean
  isLoading: boolean
  error: string | null
  onRetry: () => void
  onClearSearch: () => void
}

/** Settlement history with its four states, and the note that explains where fee and net come from. */
export function SettlementList({ rows, isFilteredOut, isLoading, error, onRetry, onClearSearch }: SettlementListProps) {
  return (
    <>
      <DataTable
        caption="Settlements"
        columns={settlementColumns}
        rows={rows}
        getRowKey={(row) => row.ref}
        renderCard={(row) => <SettlementCard row={row} />}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        empty={
          isFilteredOut
            ? {
                icon: SearchX,
                title: "No settlements match",
                description: "Check the reference or amount, or clear the search to see everything.",
                action: (
                  <Button variant="outline" className="min-h-11 rounded-full px-6" onClick={onClearSearch}>
                    Clear search
                  </Button>
                ),
              }
            : {
                icon: HandCoins,
                title: "No settlements yet",
                description:
                  "When a customer pays, the payment is converted to USDC and shows up here with its fee and the amount you receive.",
                action: (
                  <Button asChild variant="outline" className="min-h-11 rounded-full px-6">
                    <Link href="/dashboard/payments">View payments</Link>
                  </Button>
                ),
              }
        }
      />
      {rows.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Fee is the {PAYMENT_FEE_RATE * 100}% added to each payment. Fee and net are worked out from the payment amount.
        </p>
      )}
    </>
  )
}
