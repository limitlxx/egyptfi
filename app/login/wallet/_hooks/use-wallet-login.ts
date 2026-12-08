"use client"

import { useCallback, useRef, useState } from "react"
import { useAccount } from "@starknet-react/core"
import type { TypedData } from "starknet"
import { LOGIN_UNAVAILABLE_MESSAGE, readJson, type MerchantLoginResponse } from "@/lib/api-client"
import { saveMerchantLogin } from "@/lib/merchant-session"
import { signatureToStrings } from "@/lib/wallet-login"

export type WalletLoginStage = "idle" | "challenge" | "signing" | "verifying"

export type WalletLoginResult = { ok: true } | { ok: false; error: string }

interface ChallengeResponse {
  success: boolean
  error?: string
  nonce?: string
  typedData?: TypedData
}

export const SIGNING_CANCELLED = "Signing was cancelled. Nothing was sent, and no funds move when you sign in."
export const SIGNING_FAILED = "We couldn't get a signature from your wallet. Open it and try again."

const REJECTION = /reject|cancel|denied|declin|refus/i

async function postJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
}

/**
 * Signs the merchant in with the connected wallet: the server issues a single-use message, the wallet signs
 * it (this is a message, not a transaction, so nothing is spent), and the server checks the signature before
 * it hands back a session. `stage` says which step is running so the page can tell the user what to do.
 */
export function useWalletLogin() {
  const { account, address } = useAccount()
  const [stage, setStage] = useState<WalletLoginStage>("idle")
  const running = useRef<Promise<WalletLoginResult> | null>(null)

  const attempt = useCallback(async (): Promise<WalletLoginResult> => {
    if (!account || !address) return { ok: false, error: "Connect your wallet to sign in." }

    try {
      setStage("challenge")
      const challengeResponse = await postJson("/api/merchants/login/challenge", { walletAddress: address })
      const challenge = await readJson<ChallengeResponse>(challengeResponse)
      if (!challengeResponse.ok || !challenge?.success || !challenge.nonce || !challenge.typedData) {
        return { ok: false, error: challenge?.error || LOGIN_UNAVAILABLE_MESSAGE }
      }

      setStage("signing")
      let signature: string[] | null
      try {
        signature = signatureToStrings(await account.signMessage(challenge.typedData))
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        return { ok: false, error: REJECTION.test(message) ? SIGNING_CANCELLED : SIGNING_FAILED }
      }
      if (!signature) return { ok: false, error: SIGNING_FAILED }

      setStage("verifying")
      const response = await postJson("/api/merchants/login", {
        walletAddress: address,
        nonce: challenge.nonce,
        signature,
      })
      const data = await readJson<MerchantLoginResponse>(response)
      const hasKeys = data?.merchant?.apikeys?.testnet?.public_key && data.merchant.apikeys.mainnet?.public_key
      if (!response.ok || !data?.success || !data.merchant || !hasKeys) {
        return { ok: false, error: data?.error || LOGIN_UNAVAILABLE_MESSAGE }
      }

      saveMerchantLogin(data.merchant)
      return { ok: true }
    } catch {
      return { ok: false, error: LOGIN_UNAVAILABLE_MESSAGE }
    } finally {
      setStage("idle")
    }
  }, [account, address])

  /** Runs one sign-in at a time: a second call while one is open (Strict Mode, a double click) joins it, so the wallet is asked once. */
  const signIn = useCallback((): Promise<WalletLoginResult> => {
    if (!running.current) {
      running.current = attempt().finally(() => {
        running.current = null
      })
    }
    return running.current
  }, [attempt])

  return { signIn, stage }
}
