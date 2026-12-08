"use client"

import { useRef, type CSSProperties, type ReactNode } from "react"
import { useInView, useReducedMotion } from "framer-motion"
import { usePerformanceTier } from "@/hooks/use-performance-tier"
import { cn } from "@/lib/utils"

interface FloatProps {
  children: ReactNode
  className?: string
  /** Peak rise in px. */
  distance?: number
  /** Seconds for one full hop, including the small rebound. */
  duration?: number
  /** Seconds before the loop starts, to stagger neighbours. */
  delay?: number
}

/**
 * Looping hop for illustrations: a quick rise that slows at the top, a fall that speeds up,
 * a small rebound on landing, then a short rest. A CSS transform animation (compositor only, no
 * JavaScript per frame) that is paused while off screen and absent with reduced motion or on
 * the low performance tier.
 */
export function Float({ children, className, distance = 24, duration = 2.8, delay = 0 }: FloatProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const tier = usePerformanceTier()
  const onScreen = useInView(ref)
  const enabled = !reduceMotion && tier !== "low"

  const style = {
    "--float-distance": `${distance}px`,
    "--float-duration": `${duration}s`,
    "--float-delay": `${delay}s`,
  } as CSSProperties

  return (
    <div
      ref={ref}
      style={enabled ? style : undefined}
      className={cn(
        enabled && "animate-float will-change-transform",
        enabled && !onScreen && "[animation-play-state:paused]",
        className,
      )}
    >
      {children}
    </div>
  )
}
