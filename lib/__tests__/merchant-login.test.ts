import { decideLogin, type LoginCandidate } from "../merchant-login"

const merchant: LoginCandidate = {
  business_email: "Shop@Example.com",
  wallet_address: "0xabc",
  clerk_user_id: null,
}

describe("decideLogin: email", () => {
  it("rejects a caller with no Clerk session", () => {
    expect(decideLogin("email", merchant, { clerkUserId: null, verifiedEmails: [] })).toEqual({
      allowed: false,
      status: 401,
      error: "Sign in to continue",
    })
  })

  it("links the Clerk user on first login when they own the email (case-insensitive)", () => {
    const result = decideLogin("email", merchant, { clerkUserId: "user_1", verifiedEmails: ["shop@example.com"] })
    expect(result).toEqual({ allowed: true, linkClerkUser: true })
  })

  it("rejects a Clerk user who does not own the merchant's email", () => {
    const result = decideLogin("email", merchant, { clerkUserId: "user_1", verifiedEmails: ["other@example.com"] })
    expect(result).toMatchObject({ allowed: false, status: 403 })
  })

  it("lets the linked Clerk user in without relinking", () => {
    const linked = { ...merchant, clerk_user_id: "user_1" }
    expect(decideLogin("email", linked, { clerkUserId: "user_1", verifiedEmails: [] })).toEqual({
      allowed: true,
      linkClerkUser: false,
    })
  })

  it("rejects a different Clerk user even if they know the email", () => {
    const linked = { ...merchant, clerk_user_id: "user_1" }
    const result = decideLogin("email", linked, { clerkUserId: "user_2", verifiedEmails: ["shop@example.com"] })
    expect(result).toMatchObject({ allowed: false, status: 403 })
  })
})

describe("decideLogin: wallet", () => {
  it("allows a wallet-only login with no Clerk session", () => {
    expect(decideLogin("wallet", merchant, { clerkUserId: null, verifiedEmails: [] })).toEqual({
      allowed: true,
      linkClerkUser: false,
    })
  })

  it("does not link a Clerk user from a wallet login", () => {
    expect(decideLogin("wallet", merchant, { clerkUserId: "user_1", verifiedEmails: ["shop@example.com"] })).toEqual({
      allowed: true,
      linkClerkUser: false,
    })
  })

  it("rejects a Clerk session that contradicts the merchant's link", () => {
    const linked = { ...merchant, clerk_user_id: "user_1" }
    expect(decideLogin("wallet", linked, { clerkUserId: "user_2", verifiedEmails: [] })).toMatchObject({
      allowed: false,
      status: 403,
    })
  })
})
