import { useCallback, useState } from "react"
import { useSignIn, useSignUp } from "@clerk/nextjs"
import type { SocialProvider } from "@/components/auth/social-button"
import { authErrorCode, authErrorMessage, type AuthMode } from "@/lib/auth-errors"
import { AUTH_REDIRECT, SSO_CALLBACK } from "@/lib/auth-routes"

export type AuthStep = "email" | "verify" | "verifying" | "done"

const OAUTH_STRATEGY = { apple: "oauth_apple", google: "oauth_google" } as const

const UNFINISHED = "We couldn’t finish that step. Please try again, or contact support if it keeps happening."

/**
 * Email-code sign up and sign in through Clerk, plus Apple and Google redirects.
 * Steps: email, verify (waiting for the code), verifying (checking it), done.
 * `submitEmail` and `submitCode`/`resend` set their own error messages and never throw.
 */
export function useEmailAuth(mode: AuthMode) {
  const signUpState = useSignUp()
  const signInState = useSignIn()
  const [step, setStep] = useState<AuthStep>("email")
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState<string | null>(null)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [resending, setResending] = useState(false)
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null)

  const isLoaded = mode === "signup" ? signUpState.isLoaded : signInState.isLoaded

  const finish = useCallback(
    async (sessionId: string | null) => {
      const setActive = mode === "signup" ? signUpState.setActive : signInState.setActive
      if (!setActive || !sessionId) throw new Error("No session was created")
      await setActive({ session: sessionId })
      setStep("done")
    },
    [mode, signUpState.setActive, signInState.setActive],
  )

  /** Starts (or restarts) the email code. Returns false when the flow already moved to "done". */
  const sendCode = useCallback(
    async (address: string, isResend: boolean) => {
      if (mode === "signup") {
        const { signUp } = signUpState
        if (!signUp) throw new Error("Sign up is not ready")
        if (isResend && signUp.emailAddress === address) {
          await signUp.prepareEmailAddressVerification({ strategy: "email_code" })
          return true
        }
        const attempt = await signUp.create({ emailAddress: address })
        if (attempt.status === "complete") {
          await finish(attempt.createdSessionId)
          return false
        }
        if (!attempt.unverifiedFields.includes("email_address")) throw new Error(UNFINISHED)
        await attempt.prepareEmailAddressVerification({ strategy: "email_code" })
        return true
      }
      const { signIn } = signInState
      if (!signIn) throw new Error("Sign in is not ready")
      await signIn.create({ strategy: "email_code", identifier: address })
      return true
    },
    [mode, signUpState, signInState, finish],
  )

  const submitEmail = useCallback(
    async (address: string) => {
      if (!isLoaded) return
      setSending(true)
      setEmailError(null)
      try {
        const awaitingCode = await sendCode(address, false)
        setEmail(address)
        if (awaitingCode) setStep("verify")
      } catch (err) {
        if (authErrorCode(err) === "session_exists") {
          setStep("done")
          return
        }
        setEmailError(authErrorMessage(err, "email", mode))
      } finally {
        setSending(false)
      }
    },
    [isLoaded, sendCode, mode],
  )

  /** Checks the 6-digit code. Returns true on success so the caller knows whether to clear the boxes. */
  const submitCode = useCallback(
    async (code: string) => {
      if (!isLoaded) return false
      setCodeError(null)
      setStep("verifying")
      try {
        if (mode === "signup") {
          const result = await signUpState.signUp?.attemptEmailAddressVerification({ code })
          if (result?.status !== "complete") throw new Error(UNFINISHED)
          await finish(result.createdSessionId)
        } else {
          const result = await signInState.signIn?.attemptFirstFactor({ strategy: "email_code", code })
          if (result?.status !== "complete") throw new Error(UNFINISHED)
          await finish(result.createdSessionId)
        }
        return true
      } catch (err) {
        setStep("verify")
        setCodeError(authErrorCode(err) ? authErrorMessage(err, "code", mode) : UNFINISHED)
        return false
      }
    },
    [isLoaded, mode, signUpState.signUp, signInState.signIn, finish],
  )

  const resend = useCallback(async () => {
    setResending(true)
    setCodeError(null)
    try {
      await sendCode(email, true)
      return true
    } catch (err) {
      setCodeError(authErrorMessage(err, "code", mode))
      return false
    } finally {
      setResending(false)
    }
  }, [email, sendCode, mode])

  const startOAuth = useCallback(
    async (provider: SocialProvider) => {
      if (!isLoaded) return
      setPendingProvider(provider)
      setEmailError(null)
      const params = {
        strategy: OAUTH_STRATEGY[provider],
        redirectUrl: SSO_CALLBACK,
        redirectUrlComplete: AUTH_REDIRECT,
      }
      try {
        if (mode === "signup") await signUpState.signUp?.authenticateWithRedirect(params)
        else await signInState.signIn?.authenticateWithRedirect(params)
      } catch (err) {
        setEmailError(authErrorMessage(err, "oauth", mode))
        setPendingProvider(null)
      }
    },
    [isLoaded, mode, signUpState.signUp, signInState.signIn],
  )

  const changeEmail = useCallback(() => {
    setCodeError(null)
    setStep("email")
  }, [])

  const clearEmailError = useCallback(() => setEmailError(null), [])

  return {
    step,
    email,
    isLoaded,
    sending,
    resending,
    pendingProvider,
    emailError,
    codeError,
    submitEmail,
    submitCode,
    resend,
    startOAuth,
    changeEmail,
    clearEmailError,
  }
}
