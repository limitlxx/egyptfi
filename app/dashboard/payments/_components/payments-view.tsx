"use client"

import Link from "next/link"
import { useMemo } from "react"
import { ReceiptText, SearchX } from "lucide-react"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { filterPayments, hasActiveFilters } from "@/lib/payment-filters"
import { useInvoices } from "../../_hooks/use-invoices"
import { usePaymentFilters } from "../_hooks/use-payment-filters"
import { PaymentCard, paymentColumns } from "./payment-columns"
import { PaymentsToolbar } from "./payments-toolbar"

/** The payments list: toolbar plus a table (cards below md) with loading, empty, no-match and error states. */
export function PaymentsView() {
  const invoices = useInvoices()
  const { filters, setQuery, setStatus, clear } = usePaymentFilters()

  const rows = useMemo(() => filterPayments(invoices.data, filters), [invoices.data, filters])
  const hasPayments = invoices.data.length > 0
  const filtered = hasActiveFilters(filters)

  return (
    <div className="space-y-8">
      <PaymentsToolbar filters={filters} onQueryChange={setQuery} onStatusChange={setStatus} />

      <DataTable
        caption="Payments"
        columns={paymentColumns}
        rows={rows}
        getRowKey={(invoice) => invoice.ref}
        renderCard={(invoice) => <PaymentCard invoice={invoice} />}
        getRowHref={(invoice) => `/dashboard/payments/${encodeURIComponent(invoice.ref)}`}
        isLoading={invoices.isLoading}
        error={invoices.error}
        onRetry={() => void invoices.refetch()}
        empty={
          hasPayments && filtered
            ? {
                icon: SearchX,
                title: "No payments match",
                description: "Check the spelling, or clear the filters to see all your payments.",
                action: (
                  <Button variant="outline" className="min-h-11 rounded-full px-6" onClick={clear}>
                    Clear filters
                  </Button>
                ),
              }
            : {
                icon: ReceiptText,
                title: "No payments yet",
                description:
                  "Create a payment link and send it to your customer. It shows up here the moment they open it.",
                action: (
                  <Button asChild className="min-h-11 rounded-full px-6">
                    <Link href="/dashboard/payments/new">Create your first payment</Link>
                  </Button>
                ),
              }
        }
      />

      <p className="sr-only" role="status" aria-live="polite">
        {invoices.isLoading || invoices.error ? "" : `${rows.length} ${rows.length === 1 ? "payment" : "payments"} shown`}
      </p>
    </div>
  )
}
