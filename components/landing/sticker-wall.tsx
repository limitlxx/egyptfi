"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"
import {
  heroScene,
  loadImages,
  loadMatter,
  startPhysics,
  startStatic,
  type StickerScene,
} from "@/components/landing/sticker-engine"
import { getPerformanceTier } from "@/lib/performance-tier"
import { cn } from "@/lib/utils"

interface StickerWallProps {
  className?: string
  /** The art to drop. Pass a module-level constant so the effect does not restart. */
  scene?: StickerScene
}

export function StickerWall({ className, scene = heroScene }: StickerWallProps) {
  const reduceMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!container || !canvas || !ctx) return

    const tier = getPerformanceTier()
    const lowPower = reduceMotion === true || tier === "low"

    let disposed = false
    let cleanup = () => {}

    Promise.all([lowPower ? null : loadMatter(), loadImages(scene.assets)])
      .then(([matter, images]) => {
        if (disposed) return
        cleanup = matter
          ? startPhysics(matter, images, canvas, container, ctx, scene, tier === "mid" ? "mid" : "high")
          : startStatic(images, canvas, container, ctx, scene)
      })
      .catch(() => {
        // Decorative: if an image or the physics library fails to load, the hero stays empty.
      })

    return () => {
      disposed = true
      cleanup()
    }
  }, [reduceMotion, scene])

  return (
    <div ref={containerRef} aria-hidden className={cn("overflow-hidden", className)}>
      {/* pan-y keeps vertical page scrolling working on touch devices */}
      <canvas ref={canvasRef} className="block h-full w-full" style={{ touchAction: "pan-y" }} />
    </div>
  )
}
