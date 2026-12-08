"use client"

import Image from "next/image"

interface ResendTimerProps {
  secondsLeft: number
  resending: boolean
  onResend: () => void
}

/** "Resend code in 55s" with the small arc, which becomes a "Resend code" button at 0. */
export function ResendTimer({ secondsLeft, resending, onResend }: ResendTimerProps) {
  if (secondsLeft > 0) {
    return (
      <p className="flex items-center gap-[7px] font-sans text-sm text-muted-foreground">
        <Image
          src="/auth/icons/resend-arc.svg"
          alt=""
          width={16}
          height={16}
          aria-hidden
          className="motion-safe:animate-spin motion-safe:[animation-duration:2s] dark:invert"
        />
        <span>Resend code in {secondsLeft}s</span>
      </p>
    )
  }

  return (
    <button
      type="button"
      onClick={onResend}
      disabled={resending}
      className="min-h-11 rounded-full px-4 font-sans text-sm text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {resending ? "Sending a new code…" : "Resend code"}
    </button>
  )
}
