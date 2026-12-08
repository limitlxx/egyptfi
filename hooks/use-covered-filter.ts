"use client"

import { useCallback, useEffect, useRef } from "react"
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion"
import { usePerformanceTier } from "@/hooks/use-performance-tier"
import type { PerformanceTier } from "@/lib/performance-tier"

const MAX_BLUR_PX = 4
/** Share of the viewport the next layer must travel up for the effect to reach its maximum. */
const FULL_EFFECT_AT = 0.5
/** The filter is re-applied in this many steps, so small scroll deltas do not repaint the layer. */
const STEPS = 16
const DESKTOP_QUERY = "(min-width: 768px)"

/** high: blur + greyscale. mid: greyscale only (blur is the costly part on integrated GPUs). low: none. */
function filterFor(covered: number, tier: PerformanceTier) {
  if (covered === 0 || tier === "low") return "none"
  return tier === "high" ? `blur(${covered * MAX_BLUR_PX}px) grayscale(${covered})` : `grayscale(${covered})`
}

/**
 * For a sticky layer in a scroll stack: as its next sibling slides over it, returns a CSS
 * `filter` that fades the layer out (0 when the sibling is a viewport below, 1 once
 * it has travelled half the viewport). Desktop only and off with reduced motion; the value
 * is "none" otherwise, and the effect scales down with the performance tier.
 */
export function useCoveredFilter<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const filter = useMotionValue("none")
  const reduceMotion = useReducedMotion()
  const tier = usePerformanceTier()
  const { scrollY } = useScroll()

  const update = useCallback(() => {
    const next = ref.current?.nextElementSibling
    if (!next || reduceMotion || tier === "low" || !window.matchMedia(DESKTOP_QUERY).matches) {
      filter.set("none")
      return
    }
    const viewport = window.innerHeight
    const top = next.getBoundingClientRect().top
    const raw = (viewport - top) / (viewport * FULL_EFFECT_AT)
    const covered = Math.round(Math.min(1, Math.max(0, raw)) * STEPS) / STEPS
    filter.set(filterFor(covered, tier))
  }, [filter, reduceMotion, tier])

  useMotionValueEvent(scrollY, "change", update)

  useEffect(() => {
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [update])

  return { ref, filter }
}
