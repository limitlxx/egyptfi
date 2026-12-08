import { isGatedPath, shouldFinishSignIn } from "../auth-routes"

describe("isGatedPath", () => {
  it.each(["/dashboard", "/dashboard/payments/new", "/kyc"])("gates %s", (path) => {
    expect(isGatedPath(path)).toBe(true)
  })

  it.each(["/", "/pay", "/confirm", "/invoice/abc", "/docs", "/pricing", "/login", "/dashboards", "/kycx"])(
    "leaves %s public",
    (path) => {
      expect(isGatedPath(path)).toBe(false)
    },
  )

  it("tolerates a missing pathname", () => {
    expect(isGatedPath(null)).toBe(false)
    expect(isGatedPath(undefined)).toBe(false)
  })
})

describe("shouldFinishSignIn", () => {
  const signedInWithoutMerchant = {
    pathname: "/dashboard",
    clerkSignedIn: true,
    hasMerchant: false,
    hadMerchant: false,
  }

  it("finishes the sign-in when the dashboard is opened without a merchant session", () => {
    expect(shouldFinishSignIn(signedInWithoutMerchant)).toBe(true)
  })

  it.each([
    ["the visitor has no Clerk session", { clerkSignedIn: false }],
    ["a merchant session exists", { hasMerchant: true }],
    ["the merchant session was just removed (sign out)", { hadMerchant: true }],
    ["the page is public", { pathname: "/" }],
  ])("does nothing when %s", (_, change) => {
    expect(shouldFinishSignIn({ ...signedInWithoutMerchant, ...change })).toBe(false)
  })
})
