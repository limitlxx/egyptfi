import { cn } from "@/lib/utils"

interface AuthHeadingProps {
  title: string
  subtitle?: string
  /** Verification copy is Open Sans in the design; the sign-up subtitle is Inter. */
  subtitleFont?: "inter" | "sans"
  /** Hide the subtitle below md (the verify step repeats it under the envelope on phones). */
  subtitleDesktopOnly?: boolean
  className?: string
}

/** Title and subtitle block shared by every auth step. Manrope SemiBold title, muted body. */
export function AuthHeading({
  title,
  subtitle,
  subtitleFont = "inter",
  subtitleDesktopOnly = false,
  className,
}: AuthHeadingProps) {
  return (
    <div className={cn("flex w-full flex-col items-center gap-3 text-center", className)}>
      <h1 className="font-display text-xl font-semibold leading-[normal] text-hero-title md:text-2xl">
        {title}
      </h1>
      {subtitle && (
        <p
          className={cn(
            "max-w-full break-words text-sm leading-[normal] text-muted-foreground",
            subtitleFont === "inter" ? "font-inter" : "font-sans",
            subtitleDesktopOnly && "hidden md:block",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}
