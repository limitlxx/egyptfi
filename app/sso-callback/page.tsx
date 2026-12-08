import { AuthenticateWithRedirectCallback } from "@clerk/nextjs"
import { AuthShell } from "@/components/auth/auth-shell"
import { VerifyingView } from "@/components/auth/verification-status"
import { AUTH_REDIRECT } from "@/lib/auth-routes"

/** Landing point after the Apple or Google redirect. Clerk finishes the session, then sends the user on. */
export default function SsoCallbackPage() {
  return (
    <AuthShell showPanel={false}>
      <VerifyingView />
      <AuthenticateWithRedirectCallback
        signInFallbackRedirectUrl={AUTH_REDIRECT}
        signUpFallbackRedirectUrl={AUTH_REDIRECT}
      />
      <div id="clerk-captcha" />
    </AuthShell>
  )
}
