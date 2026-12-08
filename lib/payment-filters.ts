import { getPaymentStatusView } from "@/lib/payment-status"

export type PaymentStatusFilter = "all" | "awaiting" | "settled" | "failed"

export const STATUS_FILTERS: readonly { value: PaymentStatusFilter; label: string }[] = [
  { value: "all", label: "All payments" },
  { value: "awaiting", label: "Awaiting payment" },
  { value: "settled", label: "Settled" },
  { value: "failed", label: "Failed or blocked" },
]

export interface PaymentFilters {
  status: PaymentStatusFilter
  query: string
}

export const DEFAULT_FILTERS: PaymentFilters = { status: "all", query: "" }

/** The fields the filters read. `DashboardInvoice` satisfies it. */
export interface FilterablePayment {
  ref: string
  amount: number
  description?: string | null
  chain?: string | null
  status?: string | null
}

const STATUS_VALUES = new Set<string>(STATUS_FILTERS.map((f) => f.value))

/** Reads filters from URL search params, ignoring anything it does not recognise. */
export function parseFilters(params: { get(name: string): string | null }): PaymentFilters {
  const status = params.get("status") ?? ""
  return {
    status: STATUS_VALUES.has(status) ? (status as PaymentStatusFilter) : "all",
    query: (params.get("q") ?? "").slice(0, 80),
  }
}

/** The query string for `filters`, omitting defaults so the clean URL stays `/dashboard/payments`. */
export function filtersToSearch(filters: PaymentFilters): string {
  const params = new URLSearchParams()
  if (filters.status !== "all") params.set("status", filters.status)
  const query = filters.query.trim()
  if (query) params.set("q", query)
  const search = params.toString()
  return search ? `?${search}` : ""
}

export function hasActiveFilters(filters: PaymentFilters): boolean {
  return filters.status !== "all" || filters.query.trim() !== ""
}

function groupOf(status: string | null | undefined): PaymentStatusFilter | "other" {
  switch (getPaymentStatusView(status).tone) {
    case "success":
      return "settled"
    case "warning":
      return "awaiting"
    case "destructive":
      return "failed"
    default:
      return "other"
  }
}

/** Plain digits and a dot, so "$1,200.00" and "1200" both match an amount of 1200. */
function numeric(text: string): string {
  return text.replace(/[^0-9.]/g, "")
}

/**
 * Filters by status group and a free-text query. The query matches the reference, the description,
 * the network and the amount (typed with or without "$" and thousands separators).
 */
export function filterPayments<T extends FilterablePayment>(payments: readonly T[], filters: PaymentFilters): T[] {
  const query = filters.query.trim().toLowerCase()
  const queryDigits = numeric(query)

  return payments.filter((payment) => {
    if (filters.status !== "all" && groupOf(payment.status) !== filters.status) return false
    if (!query) return true

    const text = [payment.ref, payment.description, payment.chain].filter(Boolean).join(" ").toLowerCase()
    if (text.includes(query)) return true

    return queryDigits !== "" && String(payment.amount).includes(queryDigits)
  })
}
