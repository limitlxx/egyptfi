export type StatusTone = "success" | "warning" | "destructive" | "neutral"

export interface PaymentStatusView {
  label: string
  tone: StatusTone
}

const SETTLED = new Set(["confirmed", "completed", "settled", "success", "paid"])
const AWAITING = new Set(["pending", "awaiting", "processing", "created"])
const FAILED = new Set(["failed", "expired", "cancelled", "canceled", "rejected"])
const BLOCKED = new Set(["blocked"])

/**
 * Maps a backend invoice or withdrawal status to the label and tone used by the
 * dashboard pills. Unknown values stay readable and neutral instead of being guessed.
 */
export function getPaymentStatusView(status: string | null | undefined): PaymentStatusView {
  const key = (status ?? "").trim().toLowerCase()
  if (SETTLED.has(key)) return { label: "Settled", tone: "success" }
  if (AWAITING.has(key)) return { label: "Awaiting payment", tone: "warning" }
  if (BLOCKED.has(key)) return { label: "Blocked", tone: "destructive" }
  if (FAILED.has(key)) return { label: "Failed", tone: "destructive" }
  if (!key) return { label: "Unknown", tone: "neutral" }
  return { label: key.charAt(0).toUpperCase() + key.slice(1), tone: "neutral" }
}
