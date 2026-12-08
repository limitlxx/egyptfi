"use client"

import Link from "next/link"
import { useMemo } from "react"
import { ChartLine, CircleCheck, Clock, Link2, TriangleAlert } from "lucide-react"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { formatMonth, summarizeInvoices, type CurrencyTotals, type MonthTotals } from "@/lib/analytics"
import { formatMoney } from "@/lib/format"
import { StatCard } from "../../_components/stat-card"
import { useInvoices } from "../../_hooks/use-invoices"

const CURRENCY_COLUMNS: DataTableColumn<CurrencyTotals>[] = [
  { id: "currency", header: "Currency", cell: (row) => row.currency },
  { id: "created", header: "Payments", cell: (row) => row.created },
  { id: "createdAmount", header: "Billed", cell: (row) => formatMoney(row.createdAmount, row.currency) },
  { id: "settled", header: "Settled", cell: (row) => row.settled },
  { id: "settledAmount", header: "Settled value", cell: (row) => formatMoney(row.settledAmount, row.currency) },
]

const MONTH_COLUMNS: DataTableColumn<MonthTotals>[] = [
  { id: "month", header: "Month", cell: (row) => formatMonth(row.month) },
  { id: "created", header: "Payments", cell: (row) => row.created },
  { id: "settled", header: "Settled", cell: (row) => row.settled },
]

const EMPTY = { icon: ChartLine, title: "Nothing to show yet", description: "Figures appear after your first payment." }

const countOfPayments = (count: number) => `${count} ${count === 1 ? "payment" : "payments"}`

/** Figures worked out from the payment list. There is no reporting endpoint, so nothing here is estimated. */
export function AnalyticsView() {
  const { data, isLoading, error, refetch } = useInvoices()
  const summary = useMemo(() => summarizeInvoices(data), [data])

  if (error) {
    return (
      <EmptyState
        icon={TriangleAlert}
        className="py-24"
        title="We couldn't work out your figures"
        description={error}
        action={
          <Button className="min-h-11 rounded-full px-6" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      />
    )
  }

  if (!isLoading && data.length === 0) {
    return (
      <EmptyState
        {...EMPTY}
        className="py-24"
        action={
          <Button asChild className="min-h-11 rounded-full px-6">
            <Link href="/dashboard/payments/new">Create your first payment</Link>
          </Button>
        }
      />
    )
  }

  const share = summary.settledShare === null ? "" : `${summary.settledShare}% of all payments`

  return (
    <div className="space-y-10">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Payments created" icon={Link2} value={summary.created} caption="All time" isLoading={isLoading} />
        <StatCard label="Settled" icon={CircleCheck} value={summary.settled} caption={share} isLoading={isLoading} />
        <StatCard label="Awaiting payment" icon={Clock} value={summary.awaiting} caption="Not paid yet" isLoading={isLoading} />
      </div>

      <section aria-labelledby="currency-heading" className="space-y-4">
        <div>
          <h2 id="currency-heading" className="font-display text-xl font-medium text-foreground">
            By currency
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            What customers were billed, fee included. Currencies are not added together.
          </p>
        </div>
        <DataTable
          caption="Totals by currency"
          columns={CURRENCY_COLUMNS}
          rows={summary.byCurrency}
          getRowKey={(row) => row.currency}
          isLoading={isLoading}
          skeletonRows={2}
          empty={EMPTY}
          renderCard={(row) => (
            <div className="space-y-1 text-sm">
              <p className="font-medium text-foreground">{row.currency}</p>
              <p className="text-muted-foreground">
                {countOfPayments(row.created)}, {formatMoney(row.createdAmount, row.currency)} billed
              </p>
              <p className="text-muted-foreground">
                {row.settled} settled, {formatMoney(row.settledAmount, row.currency)}
              </p>
            </div>
          )}
        />
      </section>

      <section aria-labelledby="month-heading" className="space-y-4">
        <h2 id="month-heading" className="font-display text-xl font-medium text-foreground">
          By month
        </h2>
        <DataTable
          caption="Payments by month"
          columns={MONTH_COLUMNS}
          rows={summary.byMonth}
          getRowKey={(row) => row.month}
          isLoading={isLoading}
          skeletonRows={3}
          empty={EMPTY}
          renderCard={(row) => (
            <div className="space-y-1 text-sm">
              <p className="font-medium text-foreground">{formatMonth(row.month)}</p>
              <p className="text-muted-foreground">
                {countOfPayments(row.created)}, {row.settled} settled
              </p>
            </div>
          )}
        />
      </section>
    </div>
  )
}
