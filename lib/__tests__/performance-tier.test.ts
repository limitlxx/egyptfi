import { tierFromHints } from "@/lib/performance-tier"

describe("tierFromHints", () => {
  it("treats unknown hints as high", () => {
    expect(tierFromHints({})).toBe("high")
  })

  it("is low on save-data or slow networks", () => {
    expect(tierFromHints({ connection: { saveData: true } })).toBe("low")
    expect(tierFromHints({ connection: { effectiveType: "3g" } })).toBe("low")
    expect(tierFromHints({ connection: { effectiveType: "4g" } })).toBe("high")
  })

  it("is low on 2 cores or 2GB, mid on 4, high above", () => {
    expect(tierFromHints({ hardwareConcurrency: 2 })).toBe("low")
    expect(tierFromHints({ deviceMemory: 2 })).toBe("low")
    expect(tierFromHints({ hardwareConcurrency: 4 })).toBe("mid")
    expect(tierFromHints({ deviceMemory: 4 })).toBe("mid")
    expect(tierFromHints({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe("high")
  })
})
