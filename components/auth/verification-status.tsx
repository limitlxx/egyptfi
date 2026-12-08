"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { AuthHeading } from "@/components/auth/auth-heading"
import { AUTH_REDIRECT } from "@/lib/auth-routes"
import { spring } from "@/lib/motion"

/**
 * "Verifying" screen: the envelope sits still while the ring around it turns.
 * The ring is baked into the Figma group asset, so the whole group rotates and the standalone
 * envelope asset is laid on top of it. With reduced motion nothing turns and the copy carries the state.
 */
export function VerifyingView() {
  return (
    <div role="status" className="mx-auto flex w-full max-w-[334px] flex-col items-center gap-6">
      <div className="relative size-20">
        <motion.div
          aria-hidden
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
        >
          <Image src="/auth/icons/envelope-loading.svg" alt="" width={80} height={80} className="dark:invert" />
        </motion.div>
        <Image
          src="/auth/icons/envelope.svg"
          alt=""
          width={70}
          height={70}
          aria-hidden
          className="absolute left-[5px] top-[5px] dark:invert"
        />
      </div>
      <p className="text-center font-sans text-sm text-muted-foreground">
        We’re verifying your email and setting things up. Just a moment!
      </p>
    </div>
  )
}

/**
 * "You're set!" screen. The page moves on shortly; the link is the manual way. Both go to the step that
 * creates the merchant session, which then opens the dashboard. Linking straight there skips it.
 */
export function SuccessView() {
  return (
    <div role="status" className="mx-auto flex w-full max-w-[414px] flex-col items-center gap-6">
      <AuthHeading
        title="You’re set!"
        subtitle="Verification complete. You can proceed to your dashboard"
        subtitleFont="sans"
      />
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
        <Image src="/auth/icons/check.svg" alt="" width={80} height={80} aria-hidden />
      </motion.div>
      <Link
        href={AUTH_REDIRECT}
        className="inline-flex min-h-11 items-center rounded-full px-4 font-sans text-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/20"
      >
        Go to dashboard
      </Link>
    </div>
  )
}
