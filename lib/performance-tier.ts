/**
 * Device and network tiering for landing-page animation. Pure, no React.
 * - "high": full effects.
 * - "mid": keep the motion, drop the costly parts (blur, high pixel ratio, extra solver passes).
 * - "low": no physics, no filters, no looping motion. Content stays fully usable.
 * Rules and per-animation behaviour: .claude/rules/ui-motion.md ("Performance tiers").
 */
export type PerformanceTier = "low" | "mid" | "high"

export interface DeviceHints {
  hardwareConcurrency?: number
  /** Chromium only. GB, rounded down to a power of two (0.25 to 8). */
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

const SLOW_CONNECTIONS = new Set(["slow-2g", "2g", "3g"])

/** Unknown hints (Safari and Firefox expose few) count as capable: the runtime governor catches the rest. */
export function tierFromHints({ hardwareConcurrency = 8, deviceMemory = 8, connection }: DeviceHints): PerformanceTier {
  const slowNetwork = connection?.saveData === true || SLOW_CONNECTIONS.has(connection?.effectiveType ?? "")
  if (slowNetwork || hardwareConcurrency <= 2 || deviceMemory <= 2) return "low"
  if (hardwareConcurrency <= 4 || deviceMemory <= 4) return "mid"
  return "high"
}

let current: PerformanceTier | null = null
const listeners = new Set<() => void>()

/** Client only. On the server it reports "high" so server and first client render agree. */
export function getPerformanceTier(): PerformanceTier {
  if (typeof navigator === "undefined") return "high"
  current ??= tierFromHints(navigator as Navigator & DeviceHints)
  return current
}

/**
 * Called when a live animation measures sustained slow frames: every subscriber drops to the
 * low tier for the rest of the visit, because the same machine is struggling with all of them.
 */
export function markDegraded() {
  if (getPerformanceTier() === "low") return
  current = "low"
  listeners.forEach((listener) => listener())
}

export function subscribeToPerformanceTier(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
