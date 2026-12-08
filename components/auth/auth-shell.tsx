"use client"

import { useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { StickerWall } from "@/components/landing/sticker-wall"
import { authScene } from "@/components/auth/auth-scene"
import { useIsMobile } from "@/hooks/use-mobile"
import { spring, transition } from "@/lib/motion"

interface AuthShellProps {
  /** The falling-art panel. Off on the success step, where the design is a single centred column. */
  showPanel?: boolean
  children: ReactNode
}

/**
 * Page frame for sign up and sign in (Figma node 1898:1734).
 * The frame is one viewport tall and the page never scrolls. On a very short window the form column
 * scrolls by itself, so no field or button is ever cut off.
 * Desktop: two equal halves, the art panel flush to the window edges and the form (up to 400px) centred beside it.
 * Mobile: form only, the art is not rendered at all so no physics runs on phones.
 * `--auth-bg` is the page colour; floating field labels use it to cut the notch in their border.
 */
export function AuthShell({ showPanel = true, children }: AuthShellProps) {
  const isMobile = useIsMobile()
  // useIsMobile reads false until mounted; wait one commit so phones never start the physics engine.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const panelVisible = showPanel && mounted && !isMobile

  return (
    <main className="h-dvh overflow-hidden bg-[var(--auth-bg)] [--auth-bg:var(--surface)] md:[--auth-bg:var(--background)]">
      <div className="flex h-full w-full">
        <AnimatePresence initial={false}>
          {panelVisible && (
            <motion.div
              key="panel"
              aria-hidden
              className="relative h-full w-1/2 shrink-0 overflow-clip bg-surface"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition.slow}
            >
              <StickerWall scene={authScene} className="absolute inset-0" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* The side padding leaves room for focus rings and the button's hover scale inside the scroll box. */}
        <motion.div
          layout="position"
          transition={spring}
          className="flex h-full min-w-0 flex-1 flex-col overflow-y-auto px-5 py-6 md:px-3"
        >
          <div className="mx-auto my-auto w-full max-w-[400px]">{children}</div>
        </motion.div>
      </div>
    </main>
  )
}
