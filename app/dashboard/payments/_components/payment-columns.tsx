import { formatMoney, formatShortDate } from "@/lib/format"
import type { DataTableColumn } from "@/components/data-table"
import { assetNetwork } from "../../_components/payment-display"
import { StatusPill } from "../../_components/status-pill"
import type { DashboardInvoice } from "../../_hooks/use-invoices"

export const paymentColumns: DataTableColumn<DashboardInvoice>[] = [
  {
    id: "payment",
    header: "Payment",
    className: "w-[26%]",
    cell: (inv) => (
      <>
        <p className="truncate">{inv.description || "Payment link"}</p>
        <p className="mt-1.5 truncate text-sm">{inv.ref}</p>
      </>
    ),
  },
  { id: "amount", header: "Amount", className: "w-[16%]", cell: (inv) => formatMoney(inv.amount, inv.currency) },
  { id: "network", header: "Asset network", className: "w-[19%]", cell: assetNetwork },
  { id: "status", header: "Status", className: "w-[21%]", cell: (inv) => <StatusPill status={inv.status} /> },
  { id: "created", header: "Created", cell: (inv) => formatShortDate(inv.date) },
]

/** One payment as a stacked row, used below md where the table collapses. */
export function PaymentCard({ invoice }: { invoice: DashboardInvoice }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="truncate">{invoice.description || "Payment link"}</p>
        <p className="mt-1.5 truncate">{invoice.ref}</p>
        <p className="mt-1.5 text-muted-foreground">
          {assetNetwork(invoice)} · {formatShortDate(invoice.date)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xl font-semibold">{formatMoney(invoice.amount, invoice.currency)}</p>
        <StatusPill status={invoice.status} variant="text" />
      </div>
    </div>
  )
}
