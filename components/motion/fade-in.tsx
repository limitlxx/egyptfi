"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { fadeUp, revealViewport } from "@/lib/motion"

interface FadeInProps {
  children: ReactNode
  className?: string
  /** Seconds to wait once in view. */
  delay?: number
}

/** Fades and lifts content in once as it scrolls into view. */
export function FadeIn({ children, className, delay = 0 }: FadeInProps) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={revealViewport}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </motion.div>
  )
}
