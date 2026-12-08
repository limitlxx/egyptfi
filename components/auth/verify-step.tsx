"use client"

import { useState } from "react"
import Image from "next/image"
import { AlertCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { AuthHeading } from "@/components/auth/auth-heading"
import { OtpField } from "@/components/auth/otp-field"
import { ResendTimer } from "@/components/auth/resend-timer"
import { useCountdown } from "@/hooks/use-countdown"
import { transition } from "@/lib/motion"

const RESEND_AFTER_SECONDS = 60

interface VerifyStepProps {
  email: string
  /** Message for a wrong or expired code. Cleared by the parent on the next attempt. */
  error: string | null
  resending: boolean
  /** Resolves true when the code was accepted, so the boxes can stay or be cleared. */
  onSubmit: (code: string) => Promise<boolean>
  /** Resolves true when a new code was sent. */
  onResend: () => Promise<boolean>
  onChangeEmail: () => void
}

/**
 * Step 2: enter the 6-digit code. Submits by itself when the sixth digit lands, clears the boxes
 * after a wrong code, and offers a new code once the 60s timer runs out.
 * On phones the subtitle sits under the envelope, as in the mobile design.
 */
export function VerifyStep({ email, error, resending, onSubmit, onResend, onChangeEmail }: VerifyStepProps) {
  const [code, setCode] = useState("")
  const { seconds, restart } = useCountdown(RESEND_AFTER_SECONDS)
  const subtitle = `Enter the 6-digit code that was sent to ${email}`

  const handleComplete = async (value: string) => {
    const accepted = await onSubmit(value)
    if (!accepted) setCode("")
  }

  const handleResend = async () => {
    setCode("")
    if (await onResend()) restart()
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <AuthHeading
        title="Verify It’s You"
        subtitle={subtitle}
        subtitleFont="sans"
        subtitleDesktopOnly
      />

      <div className="flex w-full flex-col items-center gap-6">
        <Image src="/auth/icons/envelope.svg" alt="" width={48} height={48} aria-hidden className="dark:invert" />
        <p className="max-w-full break-words text-center font-sans text-sm text-muted-foreground md:hidden">
          {subtitle}
        </p>

        <div className="flex w-full flex-col items-center gap-6">
          <OtpField value={code} onChange={setCode} onComplete={handleComplete} invalid={!!error} />

          <AnimatePresence initial={false}>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={transition.fast}
                className="flex items-start gap-2 text-center font-sans text-sm text-destructive"
              >
                <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex flex-col items-center gap-1">
            <ResendTimer secondsLeft={seconds} resending={resending} onResend={handleResend} />
            <button
              type="button"
              onClick={onChangeEmail}
              className="min-h-11 rounded-full px-4 font-sans text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/20"
            >
              Use a different email
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
