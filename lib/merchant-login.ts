/** Fields of a merchants row that decide whether a caller may log in as that merchant. */
export interface LoginCandidate {
  business_email: string
  wallet_address: string
  clerk_user_id: string | null
}

export interface LoginCaller {
  /** Clerk user id from the verified server-side session, or null when there is no session. */
  clerkUserId: string | null
  /** Email addresses on that Clerk user whose verification status is "verified". */
  verifiedEmails: readonly string[]
}

export type LoginDecision =
  | { allowed: true; linkClerkUser: boolean }
  | { allowed: false; status: 401 | 403; error: string }

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Decides whether `caller` may receive `merchant`'s session. The Clerk identity always comes from the
 * server-verified session, never from the request body.
 *
 * - `email` login needs a Clerk session. The merchant must already be linked to that Clerk user, or
 *   (first login) the user must own the merchant's email as a verified address, which links them.
 * - `wallet` login works without a Clerk session (existing wallet-only merchants). The caller must already
 *   have proved control of the wallet with a signature (the login route checks that first). When a Clerk
 *   session is present it must not contradict the link on the merchant.
 */
export function decideLogin(
  method: "email" | "wallet",
  merchant: LoginCandidate,
  caller: LoginCaller,
): LoginDecision {
  const { clerkUserId, verifiedEmails } = caller

  if (method === "email" && !clerkUserId) {
    return { allowed: false, status: 401, error: "Sign in to continue" }
  }

  if (clerkUserId && merchant.clerk_user_id && merchant.clerk_user_id !== clerkUserId) {
    return { allowed: false, status: 403, error: "This account is linked to a different sign-in" }
  }

  if (method === "email" && clerkUserId && !merchant.clerk_user_id) {
    const ownsEmail = verifiedEmails.some((email) => same(email, merchant.business_email))
    if (!ownsEmail) {
      return { allowed: false, status: 403, error: "This email address is not verified for your sign-in" }
    }
    return { allowed: true, linkClerkUser: true }
  }

  return { allowed: true, linkClerkUser: false }
}
