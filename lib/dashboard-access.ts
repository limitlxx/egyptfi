export type DashboardAccess = "checking" | "ready" | "needs-wallet" | "wallet-mismatch"

interface AccessInput {
  /** The wallet registered to the signed-in merchant, or null while there is no merchant yet. */
  registeredWallet: string | null
  connectedWallet: string | null
  isWalletSettling: boolean
  /** Whether the Clerk user owns the merchant's email as a verified address. Null while Clerk loads. */
  ownsMerchantEmail: boolean | null
  /** True where money can be moved: an email sign-in is not enough there. */
  requiresWallet: boolean
}

/** What a signed-in merchant may see: viewing needs the merchant's email or wallet, moving money needs the wallet. */
export function dashboardAccess({
  registeredWallet,
  connectedWallet,
  isWalletSettling,
  ownsMerchantEmail,
  requiresWallet,
}: AccessInput): DashboardAccess {
  if (!registeredWallet) return "checking"
  if (!requiresWallet && ownsMerchantEmail) return "ready"
  if (isWalletSettling) return "checking"
  if (connectedWallet?.toLowerCase() === registeredWallet.toLowerCase()) return "ready"
  if (!requiresWallet && ownsMerchantEmail === null) return "checking"
  return connectedWallet ? "wallet-mismatch" : "needs-wallet"
}

export type WalletLink = "checking" | "connected" | "disconnected" | "mismatch"

/** How the connected wallet relates to the merchant's registered one, whatever the merchant may view. */
export function walletLink({
  registeredWallet,
  connectedWallet,
  isWalletSettling,
}: Pick<AccessInput, "registeredWallet" | "connectedWallet" | "isWalletSettling">): WalletLink {
  if (!registeredWallet || isWalletSettling) return "checking"
  if (!connectedWallet) return "disconnected"
  return connectedWallet.toLowerCase() === registeredWallet.toLowerCase() ? "connected" : "mismatch"
}

interface EmailAddressLike {
  emailAddress: string
  verification?: { status?: string | null } | null
}

export function ownsVerifiedEmail(addresses: readonly EmailAddressLike[], email: string): boolean {
  const wanted = email.trim().toLowerCase()
  return addresses.some(
    (address) => address.verification?.status === "verified" && address.emailAddress.toLowerCase() === wanted,
  )
}
