import Link from "next/link"
import { ShieldCheck } from "lucide-react"

interface VerificationBannerProps {
  verified: boolean
}

/**
 * Figma shows "close to your Tier 2 limit, $2,000 remaining". The backend has no tier or limit
 * data, so this states what is known: verified or not, with the next step when it is not.
 */
export function VerificationBanner({ verified }: VerificationBannerProps) {
  return (
    <section
      aria-label="Verification"
      className="flex flex-col gap-4 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between md:p-[30px]"
    >
      <div className="space-y-2.5">
        <h2 className="flex items-center gap-2 font-display text-lg font-medium text-foreground md:text-[22px] md:leading-[normal]">
          {verified && <ShieldCheck className="size-5 text-success" aria-hidden />}
          {verified ? "Your identity is verified" : "Verify your identity to raise your limits"}
        </h2>
        <p className="text-sm text-copy-secondary md:text-base">
          {verified
            ? "Transaction limits by tier will appear here once they are available."
            : "It takes a few minutes. You'll need a government ID and proof of address."}
        </p>
      </div>
      <Link
        href="/dashboard/verification"
        className="inline-flex min-h-11 items-center self-start font-sans text-base font-bold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[22px] sm:self-auto"
      >
        {verified ? "View details" : "Verify now"}
      </Link>
    </section>
  )
}
