"use client"

import { useEffect, useRef, useState } from "react"
import { animate, useReducedMotion } from "framer-motion"
import { duration, ease } from "@/lib/motion"

interface AnimatedNumberProps {
  value: number
  format: (value: number) => string
  className?: string
}

/** Counts up to `value` once it changes. Renders the final value straight away under reduced motion. */
export function AnimatedNumber({ value, format, className }: AnimatedNumberProps) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    if (reduce) {
      setDisplay(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      duration: duration.slow,
      ease,
      onUpdate: (latest) => setDisplay(latest),
      onComplete: () => {
        from.current = value
      },
    })
    return () => controls.stop()
  }, [value, reduce])

  return <span className={className}>{format(display)}</span>
}
