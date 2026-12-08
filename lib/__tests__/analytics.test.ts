import { formatMonth, summarizeInvoices } from "../analytics"

const invoices = [
  { amount: 100, currency: "NGN", status: "pending", date: "2026-11-30T23:30:00Z" },
  { amount: 200, currency: "ngn", status: "paid", date: "2026-12-01T10:00:00Z" },
  { amount: 5, currency: "USD", status: "confirmed", date: "2026-12-02T10:00:00Z" },
  { amount: 7, currency: null, status: "failed", date: "not a date" },
]

describe("summarizeInvoices", () => {
  it("counts statuses and the settled share", () => {
    expect(summarizeInvoices(invoices)).toMatchObject({ created: 4, settled: 2, awaiting: 1, settledShare: 50 })
  })

  it("keeps each currency's amounts apart", () => {
    expect(summarizeInvoices(invoices).byCurrency).toEqual([
      { currency: "NGN", created: 2, createdAmount: 300, settled: 1, settledAmount: 200 },
      { currency: "USD", created: 2, createdAmount: 12, settled: 1, settledAmount: 5 },
    ])
  })

  it("groups by UTC month, newest first, skipping unreadable dates", () => {
    expect(summarizeInvoices(invoices).byMonth).toEqual([
      { month: "2026-12", created: 2, settled: 2 },
      { month: "2026-11", created: 1, settled: 0 },
    ])
  })

  it("has no share without payments", () => {
    expect(summarizeInvoices([]).settledShare).toBeNull()
  })
})

describe("formatMonth", () => {
  it("names the month", () => {
    expect(formatMonth("2026-11")).toBe("November 2026")
  })
})
