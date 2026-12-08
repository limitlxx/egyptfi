"use client"

import Link from "next/link"
import { ChevronRight, ReceiptText, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/empty-state"
import { formatMoney, formatShortDate } from "@/lib/format"
import type { DashboardInvoice, InvoicesState } from "../_hooks/use-invoices"
import { assetNetwork } from "./payment-display"
import { StatusPill } from "./status-pill"

const RECENT_LIMIT = 5

function RowsSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-busy="true">
      <span className="sr-only">Loading recent payments</span>
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  )
}

/** Recent payments: a five-column table from md, stacked rows below it. */
export function RecentPayments({ invoices }: { invoices: InvoicesState }) {
  const rows = invoices.data.slice(0, RECENT_LIMIT)

  return (
    <section aria-labelledby="recent-heading" className="bg-surface p-5 md:bg-transparent md:p-0">
      <div className="flex items-center justify-between py-2.5 md:p-2.5">
        <h2 id="recent-heading" className="font-display text-lg font-medium text-copy-tertiary md:text-[26px] md:text-foreground">
          Recent payments
        </h2>
        <Link
          href="/dashboard/payments"
          className="inline-flex min-h-11 items-center gap-0.5 font-sans text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-2.5 md:text-xl"
        >
          View all
          <ChevronRight className="size-[18px] md:hidden" aria-hidden />
        </Link>
      </div>

      <div className="mt-5 md:mt-8" aria-live="polite">
        {invoices.isLoading ? (
          <RowsSkeleton />
        ) : invoices.error ? (
          <EmptyState
            icon={TriangleAlert}
            title="We couldn't load your payments"
            description="Your payments are safe. Check your connection and try again."
            action={
              <Button className="min-h-11" onClick={() => void invoices.refetch()}>
                Try again
              </Button>
            }
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No payments yet"
            description="Create a payment link and send it to your customer. It shows up here the moment they open it."
            action={
              <Button asChild className="min-h-11 rounded-full px-6">
                <Link href="/dashboard/payments/new">Create your first payment</Link>
              </Button>
            }
          />
        ) : (
          <>
            <table className="hidden w-full text-left md:table">
              <caption className="sr-only">Your five most recent payments</caption>
              <thead>
                <tr className="border-b border-hairline text-base text-muted-foreground">
                  <th scope="col" className="w-[26%] px-2.5 py-1.5 pb-3.5 font-normal">Payment</th>
                  <th scope="col" className="w-[17%] px-2.5 py-1.5 pb-3.5 font-normal">Amount</th>
                  <th scope="col" className="w-[19%] px-2.5 py-1.5 pb-3.5 font-normal">Asset network</th>
                  <th scope="col" className="w-[21%] px-2.5 py-1.5 pb-3.5 font-normal">Status</th>
                  <th scope="col" className="px-2.5 py-1.5 pb-3.5 font-normal">Created</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((inv) => (
                  <tr key={inv.ref} className="border-b border-hairline text-base text-copy-secondary last:border-0">
                    <td className="px-2.5 py-5">
                      <p className="truncate">{inv.description || "Payment link"}</p>
                      <p className="mt-1.5 truncate text-sm">{inv.ref}</p>
                    </td>
                    <td className="px-2.5 py-5">{formatMoney(inv.amount, inv.currency)}</td>
                    <td className="px-2.5 py-5">{assetNetwork(inv)}</td>
                    <td className="px-2.5 py-5"><StatusPill status={inv.status} /></td>
                    <td className="px-2.5 py-5">{formatShortDate(inv.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-hairline md:hidden">
              {rows.map((inv) => (
                <li key={inv.ref} className="flex items-center justify-between gap-4 py-4 text-sm text-copy-secondary">
                  <div className="min-w-0">
                    <p className="truncate">{inv.description || "Payment link"}</p>
                    <p className="mt-1.5 truncate">{inv.ref}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xl font-semibold">{formatMoney(inv.amount, inv.currency)}</p>
                    <StatusPill status={inv.status} variant="text" />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
