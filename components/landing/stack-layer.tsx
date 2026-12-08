"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { useCoveredFilter } from "@/hooks/use-covered-filter"

interface StackLayerProps {
  as?: "div" | "section"
  id?: string
  className?: string
  children: ReactNode
}

/** One sticky layer of the landing scroll stack. Blurs and greys out while the next sibling covers it. */
export function StackLayer({ as = "div", id, className, children }: StackLayerProps) {
  const { ref, filter } = useCoveredFilter<HTMLDivElement>()
  const Tag = as === "section" ? motion.section : motion.div
  return (
    <Tag ref={ref} id={id} className={className} style={{ filter }}>
      {children}
    </Tag>
  )
}
