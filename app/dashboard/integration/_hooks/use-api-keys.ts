"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { apiRequest } from "@/lib/api-client"
import { parseRotateResponse, type KeyEnvironment, type RotatedKey } from "@/lib/api-keys"
import { AuthManager } from "@/lib/auth-utils"

export type StoredKeys = Partial<Record<KeyEnvironment, string>>

const ROTATE_FAILED = "We couldn't rotate this key. Your current key still works. Please try again."
const SESSION_EXPIRED = "Your session expired. Sign in again to rotate a key."
const UNREADABLE =
  "The key may have been rotated but we couldn't read the new one. Sign out and sign in again to get your current key."

export interface ApiKeysState {
  /** The public keys saved on this device, or null until they have been read (never read during render). */
  keys: StoredKeys | null
  /** The environment whose rotation is running, if any. */
  rotating: KeyEnvironment | null
  error: string | null
  /** Resolves to the new key pair (with its one-time secret), or null after setting `error`. */
  rotate: (environment: KeyEnvironment) => Promise<RotatedKey | null>
  clearError: () => void
}

function readStored(): StoredKeys {
  return {
    testnet: AuthManager.getApiKeys("testnet")?.publicKey,
    mainnet: AuthManager.getApiKeys("mainnet")?.publicKey,
  }
}

/**
 * The merchant's API keys for the Integration screen. Public keys come from this device's session (no secret is
 * ever fetched). Rotating calls the API with the current key, then saves the new public key at once, because the
 * dashboard authenticates with it. One rotation runs at a time.
 */
export function useApiKeys(): ApiKeysState {
  const [keys, setKeys] = useState<StoredKeys | null>(null)
  const [rotating, setRotating] = useState<KeyEnvironment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  useEffect(() => setKeys(readStored()), [])

  const rotate = useCallback(async (environment: KeyEnvironment): Promise<RotatedKey | null> => {
    if (inFlight.current) return null
    inFlight.current = true
    setRotating(environment)
    setError(null)

    try {
      const result = await apiRequest<unknown>(
        "/api/merchants/api-keys",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ environment }) },
        ROTATE_FAILED,
      )
      if (result.error !== undefined) {
        setError(result.status === 401 ? SESSION_EXPIRED : ROTATE_FAILED)
        return null
      }

      const rotated = parseRotateResponse(result.data)
      if (!rotated) {
        setError(UNREADABLE)
        return null
      }

      AuthManager.setApiKeys(environment, { publicKey: rotated.publicKey })
      setKeys(readStored())
      return rotated
    } finally {
      inFlight.current = false
      setRotating(null)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return { keys, rotating, error, rotate, clearError }
}
