"use client"

import Image from "next/image"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { AuthDivider } from "@/components/auth/auth-divider"
import { AuthHeading } from "@/components/auth/auth-heading"
import { FloatingField } from "@/components/auth/floating-field"
import { SocialButton, type SocialProvider } from "@/components/auth/social-button"
import { CtaButton, ctaCompactClass } from "@/components/landing/cta-button"
import type { AuthMode } from "@/lib/auth-errors"

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address, like name@example.com."),
})
type EmailValues = z.infer<typeof schema>

const COPY = {
  signup: {
    title: "Let’s get you set up.",
    subtitle: "A few quick steps, then you’re ready to start accepting payments.",
    cta: "Get Started",
    divider: "Or sign up with",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
  signin: {
    title: "Welcome back.",
    subtitle: "Enter your email and we’ll send you a code to sign in.",
    cta: "Sign in",
    divider: "Or sign in with",
    switchPrompt: "New to EgyptFi?",
    switchLabel: "Sign up",
    switchHref: "/signup",
  },
} as const

interface EmailStepProps {
  mode: AuthMode
  defaultEmail: string
  /** Message from the server or Clerk (for example "account already exists"). */
  serverError: string | null
  /** The code request is in flight. */
  sending: boolean
  pendingProvider: SocialProvider | null
  onSubmit: (email: string) => Promise<void>
  onOAuth: (provider: SocialProvider) => void
  onClearError: () => void
}

/**
 * Step 1: email plus Apple/Google. The field is validated on blur, the button shows a spinner and
 * "Sending code…" while the request runs, and the typed email survives an error.
 */
export function EmailStep({
  mode,
  defaultEmail,
  serverError,
  sending,
  pendingProvider,
  onSubmit,
  onOAuth,
  onClearError,
}: EmailStepProps) {
  const copy = COPY[mode]
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { email: defaultEmail },
  })

  const busy = sending || pendingProvider !== null
  const { onChange: onEmailChange, ...emailField } = register("email")

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ email }) => onSubmit(email))}
      className="flex w-full flex-col gap-8"
    >
      <AuthHeading title={copy.title} subtitle={copy.subtitle} />

      <div className="flex flex-col gap-4">
        <FloatingField
          {...emailField}
          onChange={(event) => {
            onEmailChange(event)
            if (serverError) onClearError()
          }}
          type="email"
          label="Email address"
          autoComplete="email"
          inputMode="email"
          autoFocus
          disabled={busy}
          error={errors.email?.message ?? serverError}
          icon={<Image src="/auth/icons/email.svg" alt="" width={16} height={16} aria-hidden />}
        />
        <CtaButton
          type="submit"
          fullWidth
          loading={sending}
          disabled={busy}
          arrowClassName="size-4 max-md:hidden"
          className={ctaCompactClass}
        >
          {sending ? "Sending code…" : copy.cta}
        </CtaButton>
      </div>

      <div className="flex flex-col gap-4">
        <AuthDivider>{copy.divider}</AuthDivider>
        <div className="flex gap-4">
          <SocialButton
            provider="apple"
            onClick={() => onOAuth("apple")}
            loading={pendingProvider === "apple"}
            disabled={busy}
          />
          <SocialButton
            provider="google"
            onClick={() => onOAuth("google")}
            loading={pendingProvider === "google"}
            disabled={busy}
          />
        </div>
      </div>

      <p className="text-center font-sans text-sm text-muted-foreground">
        {copy.switchPrompt}{" "}
        <Link
          href={copy.switchHref}
          className="inline-flex min-h-11 items-center px-1 text-foreground underline underline-offset-4"
        >
          {copy.switchLabel}
        </Link>
      </p>
    </form>
  )
}
