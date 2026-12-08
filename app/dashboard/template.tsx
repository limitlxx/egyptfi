"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { transition } from "@/lib/motion"

/** Fades each dashboard screen in on navigation. Opacity and a small lift only. */
export default function DashboardTemplate({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={transition.base}>
      {children}
    </motion.div>
  )
}
