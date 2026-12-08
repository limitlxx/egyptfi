"use client"

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { transition } from "@/lib/motion"

interface CtaButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "className" | "onClick" | "type" | "disabled"> {
  children: ReactNode
  /** Renders a link instead of a button when set. */
  href?: string
  onClick?: () => void
  type?: "button" | "submit"
  /** Disables the button and swaps the arrow for a spinner. Change the label too: motion is not the only signal. */
  loading?: boolean
  disabled?: boolean
  /** Replaces the up-right arrow, for example the Dashboard button's grid icon. */
  icon?: ReactNode
  /** The up-right arrow. Hidden by the auth form on mobile, where the design shows a plain label. */
  arrowClassName?: string
  /** Stretch to the container width (auth form). */
  fullWidth?: boolean
  className?: string
}

/** Compact size used on the landing page (nav, hero, About): 48px tall, 20px side padding, no minimum width. */
export const ctaCompactClass = "h-12 min-w-0 px-5 md:h-12 md:min-w-0"

/** The pill call-to-action from the Figma design ("PRY BTN"): ink pill with an up-right arrow. */
export const CtaButton = forwardRef<HTMLButtonElement, CtaButtonProps>(function CtaButton(
  {
    children,
    href,
    onClick,
    type = "button",
    loading = false,
    disabled = false,
    icon,
    arrowClassName,
    fullWidth = false,
    className,
    ...buttonProps
  },
  ref,
) {
  const inactive = disabled || loading
  const classes = cn(
    "h-14 min-w-[180px] gap-2.5 rounded-full px-[30px] py-2.5 font-inter text-sm font-normal md:h-20 md:min-w-[215px]",
    fullWidth && "w-full",
    className,
  )
  const content = (
    <>
      {children}
      {loading ? (
        <Loader2 aria-hidden className="size-[22px] animate-spin motion-reduce:animate-none" />
      ) : icon ?? (
        <Image
          src="/landing/icons/arrow-down-right.svg"
          alt=""
          width={22}
          height={22}
          aria-hidden
          className={cn("-rotate-90 dark:invert", arrowClassName)}
        />
      )}
    </>
  )

  return (
    <motion.div
      className={cn("inline-flex", fullWidth && "w-full")}
      whileHover={inactive ? undefined : { scale: 1.04 }}
      whileTap={inactive ? undefined : { scale: 0.97 }}
      transition={transition.fast}
    >
      {href ? (
        <Button asChild className={classes}>
          <Link href={href}>{content}</Link>
        </Button>
      ) : (
        <Button
          {...buttonProps}
          ref={ref}
          type={type}
          onClick={onClick}
          disabled={inactive}
          aria-busy={loading || undefined}
          className={classes}
        >
          {content}
        </Button>
      )}
    </motion.div>
  )
})
