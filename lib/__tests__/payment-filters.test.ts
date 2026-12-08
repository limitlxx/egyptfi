import {
  filterPayments,
  filtersToSearch,
  hasActiveFilters,
  parseFilters,
  type FilterablePayment,
} from "../payment-filters"

const payments: FilterablePayment[] = [
  { ref: "INV-0114", amount: 1200, description: "Homepage redesign", chain: "ethereum", status: "pending" },
  { ref: "INV-1344", amount: 4800.5, description: "Bulk consult retainer", chain: "starknet", status: "failed" },
  { ref: "INV-0113", amount: 3000, description: "Brand system", chain: "starknet", status: "confirmed" },
  { ref: "INV-0200", amount: 10, description: null, chain: null, status: "blocked" },
  { ref: "INV-0201", amount: 55, description: "Odd one", chain: null, status: "somethingnew" },
]

const refs = (list: FilterablePayment[]) => list.map((p) => p.ref)
const all = { status: "all", query: "" } as const

describe("filterPayments: status", () => {
  it("returns everything for all, including unknown statuses", () => {
    expect(filterPayments(payments, all)).toHaveLength(5)
  })

  it("groups pending as awaiting", () => {
    expect(refs(filterPayments(payments, { ...all, status: "awaiting" }))).toEqual(["INV-0114"])
  })

  it("groups confirmed as settled", () => {
    expect(refs(filterPayments(payments, { ...all, status: "settled" }))).toEqual(["INV-0113"])
  })

  it("groups failed and blocked together", () => {
    expect(refs(filterPayments(payments, { ...all, status: "failed" }))).toEqual(["INV-1344", "INV-0200"])
  })
})

describe("filterPayments: query", () => {
  it("matches the reference case-insensitively", () => {
    expect(refs(filterPayments(payments, { ...all, query: "inv-0113" }))).toEqual(["INV-0113"])
  })

  it("matches the description", () => {
    expect(refs(filterPayments(payments, { ...all, query: "retainer" }))).toEqual(["INV-1344"])
  })

  it("matches the network", () => {
    expect(refs(filterPayments(payments, { ...all, query: "ethereum" }))).toEqual(["INV-0114"])
  })

  it("matches an amount typed with a dollar sign and separators", () => {
    expect(refs(filterPayments(payments, { ...all, query: "$1,200" }))).toEqual(["INV-0114"])
  })

  it("does not treat a bare symbol as an amount", () => {
    expect(filterPayments(payments, { ...all, query: "$" })).toHaveLength(0)
  })

  it("combines the query with a status", () => {
    expect(filterPayments(payments, { status: "settled", query: "starknet" })).toHaveLength(1)
    expect(filterPayments(payments, { status: "awaiting", query: "starknet" })).toHaveLength(0)
  })

  it("ignores surrounding whitespace", () => {
    expect(filterPayments(payments, { ...all, query: "   " })).toHaveLength(5)
  })
})

describe("filters in the URL", () => {
  it("parses a known status and a query", () => {
    expect(parseFilters(new URLSearchParams("status=settled&q=brand"))).toEqual({ status: "settled", query: "brand" })
  })

  it("falls back to all for an unknown status", () => {
    expect(parseFilters(new URLSearchParams("status=<script>")).status).toBe("all")
  })

  it("caps the query length", () => {
    expect(parseFilters(new URLSearchParams(`q=${"a".repeat(200)}`)).query).toHaveLength(80)
  })

  it("omits defaults from the query string", () => {
    expect(filtersToSearch(all)).toBe("")
    expect(filtersToSearch({ status: "failed", query: " a b " })).toBe("?status=failed&q=a+b")
  })

  it("reports whether any filter is active", () => {
    expect(hasActiveFilters(all)).toBe(false)
    expect(hasActiveFilters({ status: "all", query: "x" })).toBe(true)
  })
})
