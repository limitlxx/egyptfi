"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import { AnimatePresence, motion } from "framer-motion"
import { AuthShell } from "@/components/auth/auth-shell"
import { AuthLoadError, AuthSkeleton } from "@/components/auth/auth-skeleton"
import { EmailStep } from "@/components/auth/email-step"
import { SuccessView, VerifyingView } from "@/components/auth/verification-status"
import { VerifyStep } from "@/components/auth/verify-step"
import { useEmailAuth } from "@/hooks/use-email-auth"
import type { AuthMode } from "@/lib/auth-errors"
import { AUTH_REDIRECT } from "@/lib/auth-routes"
import { transition } from "@/lib/motion"

const CLERK_LOAD_TIMEOUT_MS = 10_000
const REDIRECT_DELAY_MS = 2500

/**
 * Sign up and sign in share this flow: email, 6-digit code, verifying, done (Figma node 1898:1734).
 * The art panel lives in AuthShell and stays mounted across steps, so the coins keep their place.
 */
export function AuthFlow({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const { isSignedIn } = useAuth()
  const auth = useEmailAuth(mode)
  const { step, isLoaded } = auth
  const [loadTimedOut, setLoadTimedOut] = useState(false)

  useEffect(() => {
    if (isLoaded) return
    const id = setTimeout(() => setLoadTimedOut(true), CLERK_LOAD_TIMEOUT_MS)
    return () => clearTimeout(id)
  }, [isLoaded])

  // Someone who is already signed in has nothing to do here. Only on the first step, so finishing the flow still shows "You're set!".
  useEffect(() => {
    if (isSignedIn && step === "email") router.replace(AUTH_REDIRECT)
  }, [isSignedIn, step, router])

  useEffect(() => {
    if (step !== "done") return
    const id = setTimeout(() => router.replace(AUTH_REDIRECT), REDIRECT_DELAY_MS)
    return () => clearTimeout(id)
  }, [step, router])

  const view = !isLoaded ? (loadTimedOut ? "error" : "loading") : step

  return (
    <AuthShell showPanel={step !== "done"}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={transition.base}
        >
          {view === "loading" && <AuthSkeleton />}
          {view === "error" && <AuthLoadError />}
          {view === "email" && (
            <EmailStep
              mode={mode}
              defaultEmail={auth.email}
              serverError={auth.emailError}
              sending={auth.sending}
              pendingProvider={auth.pendingProvider}
              onSubmit={auth.submitEmail}
              onOAuth={auth.startOAuth}
              onClearError={auth.clearEmailError}
            />
          )}
          {view === "verify" && (
            <VerifyStep
              email={auth.email}
              error={auth.codeError}
              resending={auth.resending}
              onSubmit={auth.submitCode}
              onResend={auth.resend}
              onChangeEmail={auth.changeEmail}
            />
          )}
          {view === "verifying" && <VerifyingView />}
          {view === "done" && <SuccessView />}
        </motion.div>
      </AnimatePresence>
    </AuthShell>
  )
}
