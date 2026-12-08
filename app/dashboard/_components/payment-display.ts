import type { DashboardInvoice } from "../_hooks/use-invoices"

/** "USDC · Starknet": merchants settle in USDC, and the chain is where the payment was created. */
export function assetNetwork(invoice: Pick<DashboardInvoice, "chain">): string {
  const chain = invoice.chain ? invoice.chain.charAt(0).toUpperCase() + invoice.chain.slice(1) : null
  return ["USDC", chain].filter(Boolean).join(" · ")
}
