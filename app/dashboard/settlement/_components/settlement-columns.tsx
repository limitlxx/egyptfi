import { formatMoney, formatShortDate } from "@/lib/format"
import type { DataTableColumn } from "@/components/data-table"
import type { SettlementRow } from "@/lib/settlement"
import { StatusPill } from "../../_components/status-pill"

export const settlementColumns: DataTableColumn<SettlementRow>[] = [
  { id: "ref", header: "Payment ref", className: "w-[17%]", cell: (row) => <span className="block truncate">{row.ref}</span> },
  { id: "gross", header: "Gross", className: "w-[15%]", cell: (row) => formatMoney(row.gross, row.currency) },
  { id: "fee", header: "Fee", className: "w-[15%]", cell: (row) => formatMoney(row.fee, row.currency) },
  { id: "net", header: "Net settled", className: "w-[17%]", cell: (row) => formatMoney(row.net, row.currency) },
  { id: "status", header: "Status", className: "w-[19%]", cell: (row) => <StatusPill status={row.status} /> },
  { id: "created", header: "Created", cell: (row) => formatShortDate(row.created) },
]

/** One settlement as a stacked row below md: what you receive first, the breakdown under it. */
export function SettlementCard({ row }: { row: SettlementRow }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="truncate">{row.ref}</p>
        <p className="mt-1.5 text-muted-foreground">
          {formatMoney(row.gross, row.currency)} gross · {formatMoney(row.fee, row.currency)} fee
        </p>
        <p className="mt-1.5 text-muted-foreground">{formatShortDate(row.created)}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xl font-semibold">{formatMoney(row.net, row.currency)}</p>
        <StatusPill status={row.status} variant="text" />
      </div>
    </div>
  )
}
