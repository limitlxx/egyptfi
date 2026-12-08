export type AuthMode = "signup" | "signin"
export type AuthErrorContext = "email" | "code" | "oauth"

const GENERIC = "Something went wrong on our side. Please try again in a moment."

/** Clerk API errors carry `errors: [{ code }]`. Reads the first code without importing Clerk. */
export function authErrorCode(err: unknown): string | null {
  if (typeof err !== "object" || err === null || !("errors" in err)) return null
  const { errors } = err as { errors: unknown }
  if (!Array.isArray(errors) || errors.length === 0) return null
  const code = (errors[0] as { code?: unknown } | null)?.code
  return typeof code === "string" ? code : null
}

function isNetworkError(err: unknown) {
  return err instanceof TypeError || (err instanceof Error && /network|fetch/i.test(err.message))
}

/**
 * Plain-language message for an auth failure: what happened and what to do next.
 * Never exposes raw codes or stack traces.
 */
export function authErrorMessage(err: unknown, context: AuthErrorContext, mode: AuthMode): string {
  const code = authErrorCode(err)

  switch (code) {
    case "form_identifier_exists":
      return "An account with this email already exists. Try signing in instead."
    case "form_identifier_not_found":
      return mode === "signin"
        ? "We couldn’t find an account with this email. Check the address or sign up instead."
        : "We couldn’t find that email. Check the address and try again."
    case "form_param_format_invalid":
    case "form_param_nil":
      return context === "code"
        ? "Enter the 6-digit code from your email."
        : "Enter a valid email address, like name@example.com."
    case "form_code_incorrect":
      return "That code isn’t right. Check your email and try again."
    case "verification_expired":
    case "verification_failed":
      return "That code has expired. Request a new one and try again."
    case "too_many_requests":
    case "rate_limit_exceeded":
      return "Too many attempts. Wait a minute, then try again."
    case "oauth_access_denied":
      return "The sign-in was cancelled. Try again when you’re ready."
    default:
      return isNetworkError(err) ? "We couldn’t reach EgyptFi. Check your connection and try again." : GENERIC
  }
}
