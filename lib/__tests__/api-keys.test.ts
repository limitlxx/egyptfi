import { keyTail, maskKey, parseRotateResponse } from "../api-keys"

describe("maskKey", () => {
  it("keeps the prefix and last four characters only", () => {
    expect(maskKey("pk_live_abcdef1234567890wxyz")).toBe("pk_live_••••••••••••wxyz")
    expect(maskKey("pk_test_abcdef1234567890wxyz")).toBe("pk_test_••••••••••••wxyz")
  })

  it("never contains the middle of the key", () => {
    const masked = maskKey("pk_live_SECRETMIDDLEPART9999")
    expect(masked).not.toContain("SECRET")
    expect(masked).not.toContain("MIDDLE")
  })

  it("gives the same length for keys of different lengths", () => {
    expect(maskKey("pk_live_short1234")).toHaveLength(maskKey("pk_live_a-much-longer-key-value-1234").length)
  })

  it("masks a key without a known prefix without inventing one", () => {
    expect(maskKey("abcdefgh1234")).toBe("••••••••••••1234")
  })
})

describe("keyTail", () => {
  it("returns the last four characters", () => {
    expect(keyTail("pk_live_abc7c21")).toBe("7c21")
  })
})

describe("parseRotateResponse", () => {
  it("reads the new key pair", () => {
    expect(
      parseRotateResponse({ success: true, apiKeys: { publicKey: "pk_live_new", secretKey: "sk_live_new", environment: "mainnet" } }),
    ).toEqual({ publicKey: "pk_live_new", secretKey: "sk_live_new" })
  })

  it.each([
    null,
    {},
    { success: true },
    { apiKeys: { publicKey: "pk_live_new" } },
    { apiKeys: { publicKey: "", secretKey: "sk" } },
    { apiKeys: "nope" },
  ])("returns null for %j", (body) => {
    expect(parseRotateResponse(body)).toBeNull()
  })
})
