"use client"

import { useEffect, useMemo, useRef, type PointerEvent } from "react"
import {
  animate,
  motion,
  motionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "framer-motion"
import { cn } from "@/lib/utils"

const WORD = "Egyptfi"
/** Soft, slightly bouncy: letters overshoot a little when they spring back. */
const SPRING = { stiffness: 220, damping: 14, mass: 0.6 }

interface LetterTarget {
  x: MotionValue<number>
  y: MotionValue<number>
  rotate: MotionValue<number>
  scale: MotionValue<number>
}

function Letter({
  char,
  target,
  wrapperRef,
}: {
  char: string
  target: LetterTarget
  wrapperRef: (el: HTMLSpanElement | null) => void
}) {
  const x = useSpring(target.x, SPRING)
  const y = useSpring(target.y, SPRING)
  return (
    // The wrapper is never transformed, so its rect gives the letter's resting position.
    <span ref={wrapperRef} className="inline-block" aria-hidden>
      <motion.span
        className="inline-block will-change-transform"
        style={{ x, y, rotate: target.rotate, scale: target.scale }}
      >
        {char}
      </motion.span>
    </span>
  )
}

/**
 * Giant footer wordmark. Letters are pushed away from the cursor and spring back;
 * a click or tap makes them wobble in a ripple from the pointer. Static with reduced motion.
 * Behaviour reference: the "Footer Field" idea in .claude/rules/3d-elements.md (no code copied).
 */
export function FooterWordmark({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const wrappers = useRef<(HTMLSpanElement | null)[]>([])
  const targets = useMemo<LetterTarget[]>(
    () =>
      Array.from(WORD, () => ({
        x: motionValue(0),
        y: motionValue(0),
        rotate: motionValue(0),
        scale: motionValue(1),
      })),
    [],
  )

  // High-rate mice fire many moves per frame: keep the latest point and measure once per frame.
  const pending = useRef<{ x: number; y: number } | null>(null)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const letterCenter = (el: HTMLSpanElement, px: number, py: number) => {
    const rect = el.getBoundingClientRect()
    const dx = rect.left + rect.width / 2 - px
    const dy = rect.top + rect.height / 2 - py
    return { dx, dy, dist: Math.hypot(dx, dy) }
  }

  const release = () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    pending.current = null
    for (const t of targets) {
      t.x.set(0)
      t.y.set(0)
    }
  }

  const repel = (px: number, py: number) => {
    const box = containerRef.current?.getBoundingClientRect()
    if (!box) return
    const radius = Math.min(320, Math.max(120, box.width * 0.22))
    const maxPush = radius * 0.4
    wrappers.current.forEach((el, i) => {
      if (!el) return
      const { dx, dy, dist } = letterCenter(el, px, py)
      if (dist >= radius) {
        targets[i].x.set(0)
        targets[i].y.set(0)
        return
      }
      const strength = (1 - dist / radius) ** 2
      // A cursor exactly on a letter's centre pushes it straight up.
      const nx = dist === 0 ? 0 : dx / dist
      const ny = dist === 0 ? -1 : dy / dist
      targets[i].x.set(nx * strength * maxPush)
      targets[i].y.set(ny * strength * maxPush)
    })
  }

  const queueRepel = (px: number, py: number) => {
    pending.current = { x: px, y: py }
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const point = pending.current
      pending.current = null
      if (point) repel(point.x, point.y)
    })
  }

  const wobble = (px: number, py: number) => {
    wrappers.current.forEach((el, i) => {
      if (!el) return
      const { dist } = letterCenter(el, px, py)
      const delay = Math.min(dist / 2500, 0.3)
      const dir = i % 2 === 0 ? 1 : -1
      animate(targets[i].rotate, [0, dir * 14, dir * -8, 0], { duration: 0.55, delay })
      animate(targets[i].scale, [1, 1.12, 0.97, 1], { duration: 0.55, delay })
    })
  }

  if (reduceMotion) {
    return (
      <p
        role="img"
        aria-label={WORD}
        className={cn("select-none text-center font-display font-extrabold", className)}
      >
        {WORD}
      </p>
    )
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    wobble(e.clientX, e.clientY)
    if (e.pointerType === "touch") repel(e.clientX, e.clientY)
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={WORD}
      // pan-y keeps vertical page scrolling working on touch devices.
      style={{ touchAction: "pan-y" }}
      className={cn("select-none py-6 text-center font-display font-extrabold", className)}
      onPointerMove={(e) => queueRepel(e.clientX, e.clientY)}
      onPointerLeave={release}
      onPointerDown={onPointerDown}
      onPointerUp={(e) => e.pointerType === "touch" && release()}
      onPointerCancel={release}
    >
      {Array.from(WORD, (char, i) => (
        <Letter
          key={`${char}-${i}`}
          char={char}
          target={targets[i]}
          wrapperRef={(el) => {
            wrappers.current[i] = el
          }}
        />
      ))}
    </div>
  )
}
