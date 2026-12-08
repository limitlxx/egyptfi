"use client"

import type { PointerEvent, ReactNode } from "react"
import { motion, useReducedMotion, useSpring } from "framer-motion"

interface TiltProps {
  children: ReactNode
  className?: string
  /** Peak tilt in degrees toward the cursor. */
  maxTilt?: number
  /** How far the element lifts on hover, in px. */
  lift?: number
}

const tiltSpring = { stiffness: 220, damping: 16, mass: 0.7 }

/**
 * Hover feedback for illustrations: lifts, leans toward the cursor and springs back on leave.
 * Touch and pen get a tap pop instead (no hover). With reduced motion it renders its children
 * untouched. Transform only.
 */
export function Tilt({ children, className, maxTilt = 9, lift = 14 }: TiltProps) {
  const reduceMotion = useReducedMotion()
  const rotateX = useSpring(0, tiltSpring)
  const rotateY = useSpring(0, tiltSpring)
  const y = useSpring(0, tiltSpring)

  if (reduceMotion) return <div className={className}>{children}</div>

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - box.left) / box.width - 0.5
    const py = (event.clientY - box.top) / box.height - 0.5
    rotateY.set(px * maxTilt * 2)
    rotateX.set(-py * maxTilt * 2)
    y.set(-lift)
  }

  const rest = () => {
    rotateX.set(0)
    rotateY.set(0)
    y.set(0)
  }

  return (
    <div className={className} style={{ perspective: 900 }}>
      <motion.div
        className="h-full w-full"
        style={{ rotateX, rotateY, y }}
        onPointerEnter={lean}
        onPointerMove={lean}
        onPointerLeave={rest}
        onPointerCancel={rest}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 1.07 }}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
      >
        {children}
      </motion.div>
    </div>
  )
}
