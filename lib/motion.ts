import type { Transition, Variants } from "framer-motion"

/**
 * Shared motion tokens. Mirrors the CSS variables in app/globals.css.
 * Rules: .claude/rules/ui-motion.md (animate transform/opacity only,
 * interactions <= 400ms, reduced motion handled by <MotionConfig> in providers).
 */
export const duration = { fast: 0.15, base: 0.25, slow: 0.4 } as const

export const ease = [0.22, 1, 0.36, 1] as const

export const spring = { type: "spring", stiffness: 380, damping: 32 } as const

export const transition = {
  fast: { duration: duration.fast, ease },
  base: { duration: duration.base, ease },
  slow: { duration: duration.slow, ease },
} satisfies Record<string, Transition>

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: transition.slow },
}

export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition.base },
}

export const staggerContainer = (stagger = 0.06, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
})

/** Default viewport config for scroll reveals: animate once, slightly before fully visible. */
export const revealViewport = { once: true, margin: "-80px" } as const
