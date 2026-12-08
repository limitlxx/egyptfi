"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/search-field"
import type { PaymentFilters } from "@/lib/payment-filters"
import { StatusFilter } from "./status-filter"

interface PaymentsToolbarProps {
  filters: PaymentFilters
  onQueryChange: (query: string) => void
  onStatusChange: (status: PaymentFilters["status"]) => void
}

/** Search, status filter and the create action. Stacks below md: search on top, then Filter and Create. */
export function PaymentsToolbar({ filters, onQueryChange, onStatusChange }: PaymentsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-3 md:gap-5">
        <SearchField
          value={filters.query}
          onChange={onQueryChange}
          placeholder="Search payments"
          label="Search payments by reference, description, network or amount"
          className="flex-1 md:w-[334px] md:flex-none"
        />
        <StatusFilter value={filters.status} onChange={onStatusChange} />
      </div>
      <Button asChild className="h-14 rounded-full px-8 md:h-16 md:w-60">
        <Link href="/dashboard/payments/new">
          <Plus className="size-[18px] md:hidden" aria-hidden />
          Create Payment
        </Link>
      </Button>
    </div>
  )
}
