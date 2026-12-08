import {
  createPaymentSchema,
  generatePaymentRef,
  getPaymentTotals,
  parseCreateResponse,
  toInitiateRequest,
  type CreatePaymentValues,
} from "../payment-schema"

const valid: CreatePaymentValues = { amount: "120.50", description: "Homepage redesign", reference: "" }
const check = (overrides: Partial<CreatePaymentValues>) => createPaymentSchema.safeParse({ ...valid, ...overrides })
const message = (overrides: Partial<CreatePaymentValues>) => {
  const result = check(overrides)
  return result.success ? null : result.error.issues[0].message
}

describe("createPaymentSchema: amount", () => {
  it.each(["1", "120.5", "120.50", "999999.99", "1000000"])("accepts %s", (amount) => {
    expect(check({ amount }).success).toBe(true)
  })

  it.each([
    ["", "Enter an amount"],
    ["abc", "Use a number with up to 2 decimals, for example 120.50"],
    ["-5", "Use a number with up to 2 decimals, for example 120.50"],
    ["1.234", "Use a number with up to 2 decimals, for example 120.50"],
    ["1e3", "Use a number with up to 2 decimals, for example 120.50"],
    ["0", "Amount must be more than 0"],
    ["0.00", "Amount must be more than 0"],
    ["1000000.01", "Amount can be at most $1,000,000"],
  ])("rejects %j", (amount, expected) => {
    expect(message({ amount })).toBe(expected)
  })

  it("rejects an amount above the limit", () => {
    expect(message({ amount: "2000000" })).toBe("Amount can be at most $1,000,000")
  })
})

describe("createPaymentSchema: description", () => {
  it("is optional", () => {
    expect(check({ description: "" }).success).toBe(true)
  })

  it("accepts exactly 31 characters and rejects 32", () => {
    expect(check({ description: "a".repeat(31) }).success).toBe(true)
    expect(message({ description: "a".repeat(32) })).toMatch(/31 characters/)
  })

  it("rejects non-ASCII text, which the on-chain encoding cannot hold", () => {
    expect(message({ description: "Café été" })).toMatch(/basic punctuation/)
    expect(message({ description: "Order 🙂" })).toMatch(/basic punctuation/)
  })

  it("rejects the Figma placeholder, which is longer than 31 characters", () => {
    expect(check({ description: "Homepage redesign - final milestone" }).success).toBe(false)
  })
})

describe("createPaymentSchema: reference", () => {
  it("is optional", () => {
    expect(check({ reference: "" }).success).toBe(true)
  })

  it.each(["INV-0114", "abc_1", "a".repeat(31)])("accepts %s", (reference) => {
    expect(check({ reference }).success).toBe(true)
  })

  it.each(["INV1", "has space", "with/slash", "a".repeat(32)])("rejects %j", (reference) => {
    expect(check({ reference }).success).toBe(false)
  })
})

describe("getPaymentTotals", () => {
  it("adds the 0.5% fee", () => {
    expect(getPaymentTotals(1200)).toEqual({ amount: 1200, fee: 6, total: 1206 })
  })

  it("rounds to whole cents", () => {
    expect(getPaymentTotals(120.5)).toEqual({ amount: 120.5, fee: 0.6, total: 121.1 })
    expect(getPaymentTotals(0.01)).toEqual({ amount: 0.01, fee: 0, total: 0.01 })
  })
})

describe("generatePaymentRef", () => {
  it("has the server's shape and fits a 31-character short string", () => {
    const ref = generatePaymentRef(1765000000000, 0.123456789)
    expect(ref).toMatch(/^egyptfi-\d{13}-[a-z0-9]{9}$/)
    expect(ref).toHaveLength(31)
  })

  it("stays 31 characters when the random part is short", () => {
    expect(generatePaymentRef(1765000000000, 0)).toHaveLength(31)
  })
})

describe("toInitiateRequest", () => {
  it("uses the entered reference when there is one", () => {
    const body = toInitiateRequest({ ...valid, reference: " INV-0114 " }, "me@shop.co", "egyptfi-generated")
    expect(body).toEqual({
      payment_ref: "INV-0114",
      local_amount: 120.5,
      local_currency: "USD",
      description: "Homepage redesign",
      chain: "starknet",
      email: "me@shop.co",
    })
  })

  it("falls back to the generated reference", () => {
    expect(toInitiateRequest(valid, "me@shop.co", "egyptfi-generated").payment_ref).toBe("egyptfi-generated")
  })
})

describe("parseCreateResponse", () => {
  const png = "data:image/png;base64,iVBORw0KGgo="

  it("reads a normal response", () => {
    const result = parseCreateResponse(
      { reference: "INV-1", authorization_url: "https://pay.example/invoice/INV-1", qr_code: png, expires_at: "2026-12-08T10:00:00Z" },
      "https://app.example",
      100,
    )
    expect(result).toEqual({
      reference: "INV-1",
      paymentUrl: "https://pay.example/invoice/INV-1",
      qrCode: png,
      expiresAt: "2026-12-08T10:00:00Z",
      totals: { amount: 100, fee: 0.5, total: 100.5 },
    })
  })

  it("falls back to the origin when the server's link is unusable", () => {
    const result = parseCreateResponse({ reference: "INV 1", authorization_url: "undefined/invoice/INV 1" }, "https://app.example", 10)
    expect(result?.paymentUrl).toBe("https://app.example/invoice/INV%201")
  })

  it("rejects a javascript: link", () => {
    const result = parseCreateResponse({ reference: "INV-1", authorization_url: "javascript:alert(1)" }, "https://app.example", 10)
    expect(result?.paymentUrl).toBe("https://app.example/invoice/INV-1")
  })

  it("drops a QR code that is not a PNG data URL", () => {
    expect(parseCreateResponse({ reference: "INV-1", qr_code: "https://evil.example/x.png" }, "https://a.co", 10)?.qrCode).toBeNull()
    expect(parseCreateResponse({ reference: "INV-1", qr_code: "data:image/svg+xml;base64,AAAA" }, "https://a.co", 10)?.qrCode).toBeNull()
  })

  it("returns null when there is no reference", () => {
    expect(parseCreateResponse({}, "https://a.co", 10)).toBeNull()
    expect(parseCreateResponse(null, "https://a.co", 10)).toBeNull()
  })
})
