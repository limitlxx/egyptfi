import { formatMoney } from "../format"

describe("formatMoney", () => {
  it("formats dollars", () => {
    expect(formatMoney(1200, "USD")).toBe("$1,200.00")
  })

  it("uses the invoice's own currency, never a dollar sign for naira", () => {
    const naira = formatMoney(101.08, "NGN")
    expect(naira).toMatch(/^(₦|NGN\s?)101\.08$/)
    expect(naira).not.toContain("$")
  })

  it("is case-insensitive and trims the code", () => {
    expect(formatMoney(5, " usd ")).toBe("$5.00")
  })

  it("defaults to USD only when the currency is missing", () => {
    expect(formatMoney(5, null)).toBe("$5.00")
    expect(formatMoney(5, undefined)).toBe("$5.00")
    expect(formatMoney(5, "")).toBe("$5.00")
  })

  it("keeps an unknown code visible instead of guessing", () => {
    expect(formatMoney(1234.5, "NOTACODE")).toBe("1,234.50 NOTACODE")
  })

  it("shows 0.00 for a value that is not a number", () => {
    expect(formatMoney(Number.NaN, "USD")).toBe("$0.00")
  })
})
