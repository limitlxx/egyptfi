"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { fadeUp, revealViewport, staggerContainer } from "@/lib/motion"

interface StaggerProps {
  children: ReactNode
  className?: string
  /** Seconds between each child. */
  stagger?: number
}

/** Container that reveals its <StaggerItem> children one after another when scrolled into view. */
export function Stagger({ children, className, stagger = 0.06 }: StaggerProps) {
  return (
    <motion.div
      className={className}
      variants={staggerContainer(stagger)}
      initial="hidden"
      whileInView="visible"
      viewport={revealViewport}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div className={className} variants={fadeUp}>
      {children}
    </motion.div>
  )
}
