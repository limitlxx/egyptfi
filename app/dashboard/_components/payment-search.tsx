"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Search, SearchX } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/empty-state"
import { formatMoney } from "@/lib/format"
import { useInvoices } from "../_hooks/use-invoices"
import { StatusPill } from "./status-pill"

/** Top bar search: finds a payment by reference or description. Loads payments only when opened. */
export function PaymentSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const invoices = useInvoices(open)

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return invoices.data.slice(0, 6)
    return invoices.data
      .filter((inv) => inv.ref.toLowerCase().includes(term) || (inv.description ?? "").toLowerCase().includes(term))
      .slice(0, 8)
  }, [invoices.data, query])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery("")
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Search payments"
          className="flex size-11 items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Search className="size-6" aria-hidden />
        </button>
      </DialogTrigger>
      <DialogContent className="gap-4 sm:max-w-lg">
        <DialogTitle className="font-display text-lg font-medium">Search payments</DialogTitle>
        <DialogDescription className="sr-only">Find a payment by reference or description.</DialogDescription>
        <Input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Reference or description"
          aria-label="Reference or description"
          className="h-11 rounded-full px-5"
        />
        <div aria-live="polite" className="min-h-40">
          {invoices.isLoading ? (
            <div className="space-y-3" role="status" aria-busy="true">
              <span className="sr-only">Loading payments</span>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : invoices.error ? (
            <EmptyState
              icon={SearchX}
              title="Search isn't available right now"
              description={invoices.error}
              action={
                <button
                  type="button"
                  onClick={() => void invoices.refetch()}
                  className="min-h-11 text-sm font-medium underline underline-offset-4"
                >
                  Try again
                </button>
              }
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={query ? "No payments match" : "No payments yet"}
              description={
                query ? "Check the reference or try part of the description." : "Payments you create will show up here."
              }
              className="py-6"
            />
          ) : (
            <ul className="divide-y divide-hairline">
              {results.map((inv) => (
                <li key={inv.ref}>
                  <Link
                    href={`/dashboard/payments?q=${encodeURIComponent(inv.ref)}`}
                    onClick={() => setOpen(false)}
                    className="flex min-h-14 items-center justify-between gap-4 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-foreground">{inv.description || inv.ref}</span>
                      <span className="block truncate text-xs text-muted-foreground">{inv.ref}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end">
                      <span className="text-sm font-medium text-foreground">{formatMoney(inv.amount, inv.currency)}</span>
                      <StatusPill status={inv.status} variant="text" className="text-xs" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
