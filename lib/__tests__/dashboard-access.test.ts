import { dashboardAccess, ownsVerifiedEmail, walletLink } from "../dashboard-access"

const base = {
  registeredWallet: "0xabc",
  connectedWallet: null,
  isWalletSettling: false,
  ownsMerchantEmail: false,
  requiresWallet: false,
}

describe("dashboardAccess", () => {
  it("lets an email sign-in view without a wallet, or with another one connected", () => {
    expect(dashboardAccess({ ...base, ownsMerchantEmail: true })).toBe("ready")
    expect(dashboardAccess({ ...base, ownsMerchantEmail: true, connectedWallet: "0xdef" })).toBe("ready")
  })

  it("still needs the wallet where money moves", () => {
    const money = { ...base, ownsMerchantEmail: true, requiresWallet: true }
    expect(dashboardAccess(money)).toBe("needs-wallet")
    expect(dashboardAccess({ ...money, connectedWallet: "0xdef" })).toBe("wallet-mismatch")
    expect(dashboardAccess({ ...money, connectedWallet: "0xABC" })).toBe("ready")
  })

  it("keeps the wallet rule for sign-ins without the merchant's email", () => {
    expect(dashboardAccess(base)).toBe("needs-wallet")
    expect(dashboardAccess({ ...base, connectedWallet: "0xdef" })).toBe("wallet-mismatch")
  })

  it("waits rather than flashing a wallet prompt while things load", () => {
    expect(dashboardAccess({ ...base, registeredWallet: null })).toBe("checking")
    expect(dashboardAccess({ ...base, isWalletSettling: true })).toBe("checking")
    expect(dashboardAccess({ ...base, ownsMerchantEmail: null })).toBe("checking")
  })
})

describe("walletLink", () => {
  const wallet = { registeredWallet: "0xabc", connectedWallet: null, isWalletSettling: false }

  it("asks for a wallet when none is connected", () => {
    expect(walletLink(wallet)).toBe("disconnected")
  })

  it("tells the registered wallet from any other, ignoring case", () => {
    expect(walletLink({ ...wallet, connectedWallet: "0xABC" })).toBe("connected")
    expect(walletLink({ ...wallet, connectedWallet: "0xdef" })).toBe("mismatch")
  })

  it("waits while the merchant or the wallet is still loading", () => {
    expect(walletLink({ ...wallet, registeredWallet: null })).toBe("checking")
    expect(walletLink({ ...wallet, isWalletSettling: true })).toBe("checking")
  })
})

describe("ownsVerifiedEmail", () => {
  const address = (emailAddress: string, status: string) => ({ emailAddress, verification: { status } })

  it("matches a verified address whatever its case", () => {
    expect(ownsVerifiedEmail([address("Shop@Example.com", "verified")], "shop@example.com")).toBe(true)
  })

  it("ignores unverified and different addresses", () => {
    expect(ownsVerifiedEmail([address("shop@example.com", "unverified")], "shop@example.com")).toBe(false)
    expect(ownsVerifiedEmail([address("other@example.com", "verified")], "shop@example.com")).toBe(false)
  })
})
