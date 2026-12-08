"use client"

import { useMemo, useState } from "react"
import { SearchField } from "@/components/search-field"
import { filterSettlements, toSettlementRows } from "@/lib/settlement"
import { useInvoices } from "../../_hooks/use-invoices"
import { SettlementList } from "./settlement-list"

/** Settlement history: the merchant's settled payments with gross, fee and net, searchable by reference or amount. */
export function SettlementView() {
  const invoices = useInvoices()
  const [query, setQuery] = useState("")

  const settled = useMemo(() => toSettlementRows(invoices.data), [invoices.data])
  const rows = useMemo(() => filterSettlements(settled, query), [settled, query])

  return (
    <div className="space-y-8">
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Search settlements"
        label="Search settlements by payment reference or amount"
        className="md:w-[334px]"
      />
      <SettlementList
        rows={rows}
        isFilteredOut={settled.length > 0 && query.trim() !== ""}
        isLoading={invoices.isLoading}
        error={invoices.error}
        onRetry={() => void invoices.refetch()}
        onClearSearch={() => setQuery("")}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {invoices.isLoading || invoices.error ? "" : `${rows.length} ${rows.length === 1 ? "settlement" : "settlements"} shown`}
      </p>
    </div>
  )
}
