const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatUsd(value: number): string {
  return usd.format(Number.isFinite(value) ? value : 0)
}

/**
 * An amount in its own currency: "$1,200.00", "₦101.08". Falls back to "101.08 XYZ" for a code Intl does not
 * know, and to USD when the currency is missing. Never labels an amount with a currency it is not in.
 */
export function formatMoney(value: number, currency: string | null | undefined): string {
  const amount = Number.isFinite(value) ? value : 0
  const code = (currency ?? "USD").trim().toUpperCase() || "USD"
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    }).format(amount)
  } catch {
    return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${code}`
  }
}

/** "Sept 5" style label, or an empty string when the input is not a valid date. */
export function formatShortDate(input: string | number | Date | null | undefined): string {
  if (input === null || input === undefined || input === "") return ""
  const date = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

/** Shortens an address or hash for display: 0x1234…abcd. */
export function truncateMiddle(value: string, head = 6, tail = 4): string {
  if (value.length <= head + tail + 1) return value
  return `${value.slice(0, head)}…${value.slice(-tail)}`
}

/** "Dec 8, 10:00 AM" in the viewer's time zone, or an empty string when the input is not a valid date. */
export function formatDateTime(input: string | number | Date | null | undefined): string {
  if (input === null || input === undefined || input === "") return ""
  const date = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}
