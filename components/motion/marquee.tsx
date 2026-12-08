"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useInView, useReducedMotion } from "framer-motion"
import { usePerformanceTier } from "@/hooks/use-performance-tier"
import { cn } from "@/lib/utils"

interface MarqueeProps {
  children: ReactNode
  className?: string
  /** Pixels per second. */
  speed?: number
  reverse?: boolean
}

/**
 * Endless horizontal ticker driven by a CSS transform animation, so it runs on the compositor
 * with no JavaScript per frame. Paused while off screen and on hover/focus. With reduced motion
 * or on the low performance tier it stops and becomes a horizontally scrollable row.
 * The duplicate copy is aria-hidden.
 */
export function Marquee({
  children,
  className,
  speed = 40,
  reverse = false,
}: MarqueeProps) {
  const reduceMotion = useReducedMotion()
  const tier = usePerformanceTier()
  const still = reduceMotion === true || tier === "low"

  const rootRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const onScreen = useInView(rootRef)
  const [duration, setDuration] = useState<number | null>(null)

  // One copy is exactly one period (two identical copies, each ending in the same padding).
  useEffect(() => {
    const copy = copyRef.current
    if (!copy || still) return
    const measure = () => setDuration(copy.offsetWidth / speed)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(copy)
    return () => observer.disconnect()
  }, [speed, still])

  return (
    <div
      ref={rootRef}
      className={cn(
        "group [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
        still ? "overflow-x-auto" : "overflow-hidden",
        className,
      )}
    >
      <div
        data-offscreen={!onScreen}
        className={cn(
          "flex w-max",
          !still &&
            "animate-marquee will-change-transform data-[offscreen=true]:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]",
        )}
        style={
          still
            ? undefined
            : {
                animationDuration: duration ? `${duration}s` : undefined,
                animationPlayState: duration ? undefined : "paused",
                animationDirection: reverse ? "reverse" : "normal",
              }
        }
      >
        <div ref={copyRef} className="flex shrink-0 gap-10 pr-10">
          {children}
        </div>
        {!still && (
          <div className="flex shrink-0 gap-10 pr-10" aria-hidden>
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
