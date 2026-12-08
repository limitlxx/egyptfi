"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useClerk, useUser } from "@clerk/nextjs"
import { AuthManager } from "@/lib/auth-utils"
import { SIGN_IN_ROUTE } from "@/lib/auth-routes"
import { requestEmailLogin, type EmailLoginResult } from "@/lib/email-login"
import { saveMerchantLogin } from "@/lib/merchant-session"

/**
 * Finishes an email, Apple or Google sign-in: Clerk only proves who the person is, so this asks the server
 * for their merchant session and opens the dashboard. Does nothing for visitors without a Clerk session.
 */
export function useEmailSession() {
  const router = useRouter()
  const clerk = useClerk()
  const { user } = useUser()
  const email = user?.primaryEmailAddress?.emailAddress ?? null
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const request = useRef<{ key: string; result: Promise<EmailLoginResult> } | null>(null)

  useEffect(() => {
    if (!email || AuthManager.getMerchantInfo()?.walletAddress) return
    let cancelled = false
    const key = `${email}:${attempt}`
    // One request per email and attempt, even when React runs the effect twice.
    if (request.current?.key !== key) request.current = { key, result: requestEmailLogin(email) }
    setError(null)
    void request.current.result.then((result) => {
      if (cancelled) return
      if (!result.ok) {
        setError(result.error)
        return
      }
      saveMerchantLogin(result.merchant)
      router.replace("/dashboard")
    })
    return () => {
      cancelled = true
    }
  }, [email, attempt, router])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  const useAnotherEmail = useCallback(async () => {
    await clerk.signOut(async () => {})
    router.replace(SIGN_IN_ROUTE)
  }, [clerk, router])

  return { email, error, isSigningIn: !!email && !error, retry, useAnotherEmail }
}
