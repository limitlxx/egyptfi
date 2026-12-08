import { getPaymentStatusView } from "@/lib/payment-status"

export interface AnalyticsInvoice {
  amount: number
  currency?: string | null
  status?: string | null
  date?: string | null
}

export interface CurrencyTotals {
  currency: string
  created: number
  createdAmount: number
  settled: number
  settledAmount: number
}

export interface MonthTotals {
  /** `YYYY-MM`, in UTC. */
  month: string
  created: number
  settled: number
}

export interface Analytics {
  created: number
  settled: number
  awaiting: number
  /** Whole percent of payments that settled, or null with no payments. */
  settledShare: number | null
  byCurrency: CurrencyTotals[]
  byMonth: MonthTotals[]
}

/** Totals from the merchant's invoices. Amounts are never added across currencies. */
export function summarizeInvoices(invoices: readonly AnalyticsInvoice[]): Analytics {
  const currencies = new Map<string, CurrencyTotals>()
  const months = new Map<string, MonthTotals>()
  let settled = 0
  let awaiting = 0

  for (const invoice of invoices) {
    const tone = getPaymentStatusView(invoice.status).tone
    const isSettled = tone === "success"
    if (isSettled) settled += 1
    if (tone === "warning") awaiting += 1

    const currency = invoice.currency?.toUpperCase() || "USD"
    const totals = currencies.get(currency) ?? { currency, created: 0, createdAmount: 0, settled: 0, settledAmount: 0 }
    totals.created += 1
    totals.createdAmount += invoice.amount
    if (isSettled) {
      totals.settled += 1
      totals.settledAmount += invoice.amount
    }
    currencies.set(currency, totals)

    const time = invoice.date ? new Date(invoice.date) : null
    if (!time || Number.isNaN(time.getTime())) continue
    const month = time.toISOString().slice(0, 7)
    const bucket = months.get(month) ?? { month, created: 0, settled: 0 }
    bucket.created += 1
    if (isSettled) bucket.settled += 1
    months.set(month, bucket)
  }

  return {
    created: invoices.length,
    settled,
    awaiting,
    settledShare: invoices.length ? Math.round((settled / invoices.length) * 100) : null,
    byCurrency: [...currencies.values()].sort((a, b) => b.created - a.created || a.currency.localeCompare(b.currency)),
    byMonth: [...months.values()].sort((a, b) => b.month.localeCompare(a.month)),
  }
}

/** "2026-11" as "November 2026". */
export function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  )
}
