import { TIERS, describeVerification, limitProgress } from "../verification"

describe("describeVerification", () => {
  it("is verified only for the verified status", () => {
    expect(describeVerification("verified", true).state).toBe("verified")
    expect(describeVerification(" Verified ", false).state).toBe("verified")
  })

  it("is in review only when a proof was actually submitted", () => {
    expect(describeVerification("pending", true).state).toBe("in-review")
  })

  it("treats the database default (pending with no proof) as not started", () => {
    expect(describeVerification("pending", false).state).toBe("not-started")
  })

  it.each([null, undefined, "", "none", "something-new"])("treats %j as not started", (status) => {
    expect(describeVerification(status, false).state).toBe("not-started")
    expect(describeVerification(status, true).state).toBe("not-started")
  })

  it.each(["rejected", "failed"])("reports %s as rejected", (status) => {
    expect(describeVerification(status, true).state).toBe("rejected")
  })
})

describe("TIERS", () => {
  it("lists tiers 0 to 4 in order", () => {
    expect(TIERS.map((tier) => tier.level)).toEqual([0, 1, 2, 3, 4])
  })

  it("has requirements only where the design shows them", () => {
    expect(TIERS.filter((tier) => tier.requirements).map((tier) => tier.level)).toEqual([2, 3])
  })
})

describe("limitProgress", () => {
  it("works out what is left and how full the bar is", () => {
    expect(limitProgress({ used: 7000, total: 9000 })).toEqual({ remaining: 2000, percentUsed: (7000 / 9000) * 100 })
  })

  it("never goes below zero remaining or above a full bar", () => {
    expect(limitProgress({ used: 12000, total: 9000 })).toEqual({ remaining: 0, percentUsed: 100 })
  })

  it("handles nothing used", () => {
    expect(limitProgress({ used: 0, total: 500 })).toEqual({ remaining: 500, percentUsed: 0 })
  })

  it.each([
    { used: 1, total: 0 },
    { used: -1, total: 10 },
    { used: Number.NaN, total: 10 },
    { used: 1, total: Number.POSITIVE_INFINITY },
  ])("returns null for %j", (limit) => {
    expect(limitProgress(limit)).toBeNull()
  })
})
