import { filterSettlements, splitSettlement, toSettlementRows } from "../settlement"

describe("splitSettlement", () => {
  it("takes the 0.5% that sits on top out of the stored total", () => {
    expect(splitSettlement(1005)).toEqual({ fee: 5, net: 1000 })
  })

  it("keeps fee plus net equal to gross after rounding", () => {
    for (const gross of [0.01, 3000, 101.08, 11118.8, 2450, 7.77]) {
      const { fee, net } = splitSettlement(gross)
      expect(Math.round((fee + net) * 100)).toBe(Math.round(gross * 100))
      expect(fee).toBeGreaterThanOrEqual(0)
    }
  })

  it("rounds to whole cents", () => {
    expect(splitSettlement(3000)).toEqual({ fee: 14.93, net: 2985.07 })
  })
})

describe("toSettlementRows", () => {
  const invoices = [
    { ref: "INV-1", amount: 1005, currency: "NGN", status: "confirmed", date: "2026-09-12" },
    { ref: "INV-2", amount: 1200, status: "pending", date: "2026-09-05" },
    { ref: "INV-3", amount: 300, status: "failed", date: "2026-09-04" },
    { ref: "INV-4", amount: 2010, status: "completed", date: "2026-09-10" },
    { ref: "INV-5", amount: 50, status: undefined, date: null },
  ]

  it("keeps only settled payments, in the order given", () => {
    expect(toSettlementRows(invoices).map((row) => row.ref)).toEqual(["INV-1", "INV-4"])
  })

  it("carries gross, fee, net and the dates", () => {
    expect(toSettlementRows(invoices)[0]).toEqual({
      ref: "INV-1",
      gross: 1005,
      currency: "NGN",
      fee: 5,
      net: 1000,
      status: "confirmed",
      created: "2026-09-12",
    })
  })

  it("returns nothing when nothing has settled", () => {
    expect(toSettlementRows([{ ref: "INV-2", amount: 1200, status: "pending" }])).toEqual([])
  })
})

describe("filterSettlements", () => {
  const rows = toSettlementRows([
    { ref: "INV-0113", amount: 3015, status: "confirmed" },
    { ref: "INV-0112", amount: 2450.5, status: "settled" },
  ])

  it("returns every row for an empty query", () => {
    expect(filterSettlements(rows, "  ")).toHaveLength(2)
  })

  it("matches the reference case-insensitively", () => {
    expect(filterSettlements(rows, "inv-0112").map((r) => r.ref)).toEqual(["INV-0112"])
  })

  it("matches the gross amount with a dollar sign and separators", () => {
    expect(filterSettlements(rows, "$3,015").map((r) => r.ref)).toEqual(["INV-0113"])
  })

  it("does not treat a bare symbol as an amount", () => {
    expect(filterSettlements(rows, "$")).toHaveLength(0)
  })
})
