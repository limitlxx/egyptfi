import { getPaymentStatusView } from "../payment-status"
import { formatShortDate, formatUsd, truncateMiddle } from "../format"

describe("getPaymentStatusView", () => {
  it.each([
    ["confirmed", "Settled", "success"],
    ["completed", "Settled", "success"],
    ["pending", "Awaiting payment", "warning"],
    ["failed", "Failed", "destructive"],
    ["blocked", "Blocked", "destructive"],
    ["  CONFIRMED ", "Settled", "success"],
  ])("maps %s to %s", (input, label, tone) => {
    expect(getPaymentStatusView(input)).toEqual({ label, tone })
  })

  it("keeps unknown statuses readable and neutral", () => {
    expect(getPaymentStatusView("refunded")).toEqual({ label: "Refunded", tone: "neutral" })
    expect(getPaymentStatusView(null)).toEqual({ label: "Unknown", tone: "neutral" })
  })
})

describe("format helpers", () => {
  it("formats USD with two decimals", () => {
    expect(formatUsd(8420)).toBe("$8,420.00")
    expect(formatUsd(Number.NaN)).toBe("$0.00")
  })

  it("formats short dates and tolerates bad input", () => {
    expect(formatShortDate("2025-09-05T12:00:00Z")).toBe("Sep 5")
    expect(formatShortDate("not a date")).toBe("")
    expect(formatShortDate(undefined)).toBe("")
  })

  it("truncates long values only", () => {
    expect(truncateMiddle("0x1234567890abcdef")).toBe("0x1234…cdef")
    expect(truncateMiddle("0x12")).toBe("0x12")
  })
})
