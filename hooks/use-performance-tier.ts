"use client"

import { useSyncExternalStore } from "react"
import { getPerformanceTier, subscribeToPerformanceTier, type PerformanceTier } from "@/lib/performance-tier"

const serverTier = (): PerformanceTier => "high"

/** Hydration-safe: "high" on the server and first render, then the measured tier. Updates if a runtime check degrades it. */
export function usePerformanceTier(): PerformanceTier {
  return useSyncExternalStore(subscribeToPerformanceTier, getPerformanceTier, serverTier)
}
