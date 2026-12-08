export const SIGN_IN_ROUTE = "/login"
export const WALLET_LOGIN_ROUTE = "/login/wallet"
export const DASHBOARD_ROUTE = "/dashboard"

/**
 * Where Clerk sends someone once email or Apple/Google sign-in finishes. The wallet step comes
 * next because it creates the merchant session; it forwards to the dashboard when one exists.
 */
export const AUTH_REDIRECT = WALLET_LOGIN_ROUTE
export const SSO_CALLBACK = "/sso-callback"

/** Routes that need a verified merchant session. Everything else (landing, customer pages) stays public. */
const GATED_PREFIXES = ["/dashboard", "/kyc"]

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function isGatedPath(pathname: string | null | undefined): boolean {
  return !!pathname && matchesPrefix(pathname, GATED_PREFIXES)
}

/**
 * Whether to send a visitor on to finish signing in instead of showing "Sign in to continue": they are on
 * a gated route with an email, Apple or Google session but no merchant session yet. Not when a merchant
 * session disappeared while they were there, which means they signed out (possibly in another tab).
 */
export function shouldFinishSignIn(visit: {
  pathname: string | null | undefined
  clerkSignedIn: boolean
  hasMerchant: boolean
  hadMerchant: boolean
}): boolean {
  return isGatedPath(visit.pathname) && visit.clerkSignedIn && !visit.hasMerchant && !visit.hadMerchant
}
