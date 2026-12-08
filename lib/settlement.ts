import { PAYMENT_FEE_RATE } from "@/lib/payment-schema"
import { getPaymentStatusView } from "@/lib/payment-status"

/** The invoice fields settlement rows are built from. `DashboardInvoice` satisfies it. */
export interface SettlementSource {
  ref: string
  amount: number
  currency?: string | null
  status?: string | null
  date?: string | null
}

export interface SettlementRow {
  ref: string
  /** What the customer paid: the invoice amount, which already includes the fee. */
  gross: number
  /** The invoice currency; gross, fee and net are all in it. */
  currency: string | null | undefined
  /** Share of `gross` that is the platform fee. Derived, not stored. */
  fee: number
  /** `gross` minus `fee`: what reaches the merchant. Derived, not stored. */
  net: number
  status: string | null | undefined
  created: string | null | undefined
}

/**
 * Fee and net for a settled payment. The create route stores the invoice as `amount + 0.5%`, so the fee is
 * the part of the stored total that sits on top. Neither number is saved anywhere, which is why this derives
 * them; replace it once the API returns the real figures. Rounded to whole cents.
 */
export function splitSettlement(gross: number): { fee: number; net: number } {
  const grossCents = Math.round(gross * 100)
  const netCents = Math.round(grossCents / (1 + PAYMENT_FEE_RATE))
  return { fee: (grossCents - netCents) / 100, net: netCents / 100 }
}

/** Settlement history: only payments that have settled, newest first as the API returns them. */
export function toSettlementRows(invoices: readonly SettlementSource[]): SettlementRow[] {
  return invoices
    .filter((invoice) => getPaymentStatusView(invoice.status).tone === "success")
    .map((invoice) => ({
      ref: invoice.ref,
      gross: invoice.amount,
      currency: invoice.currency,
      ...splitSettlement(invoice.amount),
      status: invoice.status,
      created: invoice.date,
    }))
}

/** Matches the reference, or the gross amount typed with or without "$" and separators. */
export function filterSettlements(rows: readonly SettlementRow[], query: string): SettlementRow[] {
  const term = query.trim().toLowerCase()
  if (!term) return [...rows]
  const digits = term.replace(/[^0-9.]/g, "")
  return rows.filter((row) => row.ref.toLowerCase().includes(term) || (digits !== "" && String(row.gross).includes(digits)))
}
