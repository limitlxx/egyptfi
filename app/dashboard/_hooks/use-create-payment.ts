"use client"

import { useCallback, useRef, useState } from "react"
import { apiRequest } from "@/lib/api-client"
import { AuthManager } from "@/lib/auth-utils"
import {
  generatePaymentRef,
  parseCreateResponse,
  toInitiateRequest,
  type CreatedPayment,
  type CreatePaymentValues,
} from "@/lib/payment-schema"

export const CREATE_FAILED = "We couldn't create this payment link. Nothing was charged. Please try again."
const SESSION_EXPIRED = "Your session expired. Sign in again to create a payment."
const REFERENCE_TAKEN = "That reference is already used. Choose a different one, or leave it blank."
const REJECTED = "Some details were not accepted. Check the amount and description and try again."

/** Plain-language message for a failed create, keyed on the HTTP status (the server's own text is never shown). */
export function createErrorMessage(status: number | undefined): string {
  switch (status) {
    case 401:
      return SESSION_EXPIRED
    case 409:
      return REFERENCE_TAKEN
    case 400:
      return REJECTED
    default:
      return CREATE_FAILED
  }
}

export interface CreatePaymentState {
  /** Resolves to the created payment, or null after setting `error`. Ignored while a create is running. */
  create: (values: CreatePaymentValues) => Promise<CreatedPayment | null>
  isPending: boolean
  error: string | null
  clearError: () => void
}

/**
 * Creates a payment link through `/api/payments/initiate`. The server saves the invoice and submits the
 * on-chain payment itself, so there is no wallet prompt on this path. A second call while one is in flight
 * is ignored, which is what stops a double submit from Enter, double click or key repeat.
 */
export function useCreatePayment(): CreatePaymentState {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  const create = useCallback(async (values: CreatePaymentValues): Promise<CreatedPayment | null> => {
    if (inFlight.current) return null
    inFlight.current = true
    setIsPending(true)
    setError(null)

    try {
      const email = AuthManager.getMerchantInfo()?.businessEmail
      if (!email) {
        setError(SESSION_EXPIRED)
        return null
      }

      const body = toInitiateRequest(values, email, generatePaymentRef())
      const result = await apiRequest<unknown>(
        "/api/payments/initiate",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
        CREATE_FAILED,
      )
      if (result.error !== undefined) {
        setError(createErrorMessage(result.status))
        return null
      }

      const created = parseCreateResponse(result.data, window.location.origin, body.local_amount)
      if (!created) {
        setError(CREATE_FAILED)
        return null
      }
      return created
    } finally {
      inFlight.current = false
      setIsPending(false)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return { create, isPending, error, clearError }
}
