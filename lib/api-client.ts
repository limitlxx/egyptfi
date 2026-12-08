import { AuthManager } from "@/lib/auth-utils"

/**
 * Reads a response body as JSON without throwing. A route that crashes before it can answer
 * (for example when the database is down) returns an empty 500, and `response.json()` would turn
 * that into "Unexpected end of JSON input". Callers get `null` instead and show their own message.
 */
export async function readJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T
  } catch {
    return null
  }
}

export const LOGIN_UNAVAILABLE_MESSAGE = "We couldn’t sign you in right now. Please try again in a moment."

/** Body of `/api/merchants/login`. API keys are optional so callers can cope with a merchant that has none yet. */
export interface MerchantLoginResponse {
  success: boolean
  error?: string
  merchant?: {
    id: string
    business_name: string
    business_email: string
    wallet_address: string
    created_at?: string
    webhook?: string
    phone?: string
    local_currency?: string
    business_logo?: string
    apikeys?: {
      testnet?: { public_key: string }
      mainnet?: { public_key: string }
    }
  }
}

export type ApiResult<T> =
  | { data: T; error?: undefined; status?: undefined }
  | { data?: undefined; error: string; /** HTTP status, absent when the request never got an answer. */ status?: number }

export const REQUEST_FAILED_MESSAGE = "Something went wrong. Please try again in a moment."

interface ErrorBody {
  error?: unknown
  message?: unknown
}

function errorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === "object") {
    const { error, message } = body as ErrorBody
    if (typeof error === "string" && error) return error
    if (typeof message === "string" && message) return message
  }
  return fallback
}

/**
 * Typed wrapper over `AuthManager.makeAuthenticatedRequest`. Never throws: a network failure,
 * a missing session, a non-2xx status or an unreadable body all come back as `{ error }` with
 * a message that is safe to show. The server's own text is used only for 4xx answers; a 5xx body
 * can carry internals, so it is replaced by `fallbackError`. `T` describes a successful body only.
 */
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  fallbackError: string = REQUEST_FAILED_MESSAGE,
): Promise<ApiResult<T>> {
  let response: Response
  try {
    response = await AuthManager.makeAuthenticatedRequest(url, options)
  } catch {
    return { error: fallbackError }
  }

  const body = await readJson<unknown>(response)
  if (!response.ok) {
    const message = response.status >= 500 ? fallbackError : errorMessage(body, fallbackError)
    return { error: message, status: response.status }
  }
  if (body === null) return { error: fallbackError, status: response.status }
  return { data: body as T }
}
