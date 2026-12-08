"use client"

import Image from "next/image"
import { Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { transition } from "@/lib/motion"

export type SocialProvider = "apple" | "google"

interface SocialButtonProps {
  provider: SocialProvider
  onClick: () => void
  /** This provider's redirect is starting. Shows a spinner and blocks double clicks. */
  loading?: boolean
  disabled?: boolean
}

const googleMask = "url(/auth/icons/google-mask.svg)"

function GoogleMark() {
  // Same construction as the Figma symbol: the artwork is masked by its own outline.
  return (
    <span aria-hidden className="relative block h-[18px] w-[17px] shrink-0 overflow-clip">
      <span
        className="absolute inset-[-0.43%_-0.74%_-0.74%_-0.75%]"
        style={{
          WebkitMaskImage: googleMask,
          maskImage: googleMask,
          maskMode: "alpha",
          maskRepeat: "no-repeat",
          maskSize: "17px 18px",
          maskPosition: "0.127px 0.077px",
          maskClip: "no-clip",
          maskComposite: "intersect",
        }}
      >
        <span className="absolute inset-[-14.11%_-2.72%_-2.58%_-8.97%]">
          <Image src="/auth/icons/google.svg" alt="" width={19.2715} height={21.2472} className="block size-full max-w-none" />
        </span>
      </span>
    </span>
  )
}

/** "Apple" and "Google" pills from the design: outlined, button height, icon plus label. */
export function SocialButton({ provider, onClick, loading = false, disabled = false }: SocialButtonProps) {
  const isApple = provider === "apple"
  const inactive = disabled || loading

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={inactive}
      aria-busy={loading || undefined}
      whileTap={inactive ? undefined : { scale: 0.97 }}
      transition={transition.fast}
      className={cn(
        "flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border-[0.6px] border-input px-4",
        "font-inter text-sm text-muted-foreground outline-none",
        "transition-colors duration-150 hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/20",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent",
      )}
    >
      {loading ? (
        <Loader2 aria-hidden className="size-[18px] animate-spin motion-reduce:animate-none" />
      ) : isApple ? (
        <Image src="/auth/icons/apple.svg" alt="" width={15} height={18} aria-hidden className="dark:invert" />
      ) : (
        <GoogleMark />
      )}
      {isApple ? "Apple" : "Google"}
    </motion.button>
  )
}
