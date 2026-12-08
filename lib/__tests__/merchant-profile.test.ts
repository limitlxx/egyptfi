import { LOGO_MAX_BYTES, businessSchema, logoProblem, webhookSchema } from "../merchant-profile"

const valid = { businessName: "Test Shop", phone: "", currency: "NGN" }

describe("businessSchema", () => {
  it("accepts an empty phone number and trims the name", () => {
    expect(businessSchema.parse({ ...valid, businessName: "  Test Shop " }).businessName).toBe("Test Shop")
  })

  it.each([{ businessName: " " }, { phone: "call me" }, { phone: "123" }, { currency: "" }])("rejects %p", (change) => {
    expect(businessSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })
})

describe("webhookSchema", () => {
  it.each(["", "https://example.com/hooks/egyptfi"])("accepts %p", (webhookUrl) => {
    expect(webhookSchema.safeParse({ webhookUrl }).success).toBe(true)
  })

  it.each(["http://example.com", "example.com", "javascript:alert(1)"])("rejects %p", (webhookUrl) => {
    expect(webhookSchema.safeParse({ webhookUrl }).success).toBe(false)
  })
})

describe("logoProblem", () => {
  it("accepts a small PNG", () => {
    expect(logoProblem({ type: "image/png", size: 1024 })).toBeNull()
  })

  it("refuses SVG, which can carry scripts", () => {
    expect(logoProblem({ type: "image/svg+xml", size: 1024 })).toMatch(/PNG/)
  })

  it("refuses an oversized image", () => {
    expect(logoProblem({ type: "image/jpeg", size: LOGO_MAX_BYTES + 1 })).toMatch(/5 MB/)
  })
})
