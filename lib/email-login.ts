import { LOGIN_UNAVAILABLE_MESSAGE, readJson, type MerchantLoginResponse } from "@/lib/api-client"

export type EmailLoginResult =
  | { ok: true; merchant: NonNullable<MerchantLoginResponse["merchant"]> }
  | { ok: false; error: string }

/**
 * Exchanges the current Clerk session for the merchant account that uses `email`. The server reads who is
 * asking from the Clerk cookie, never from this body. Never throws.
 */
export async function requestEmailLogin(email: string): Promise<EmailLoginResult> {
  try {
    const response = await fetch("/api/merchants/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
    const data = await readJson<MerchantLoginResponse>(response)
    const keys = data?.merchant?.apikeys
    if (response.ok && data?.success && data.merchant && keys?.testnet && keys.mainnet) {
      return { ok: true, merchant: data.merchant }
    }
    const reason = response.status < 500 ? data?.error : undefined
    return { ok: false, error: reason || LOGIN_UNAVAILABLE_MESSAGE }
  } catch {
    return { ok: false, error: LOGIN_UNAVAILABLE_MESSAGE }
  }
}
