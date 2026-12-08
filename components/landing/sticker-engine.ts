import type Matter from "matter-js"
import { stickerAssets, type StickerAsset } from "@/components/landing/sticker-assets"
import { markDegraded } from "@/lib/performance-tier"

/**
 * What the engine draws. Defaults reproduce the landing hero; other surfaces (for example the auth
 * pages) pass their own art instead of a second engine. Size is not part of a scene: see STICKER_SIZE.
 */
export interface StickerScene {
  assets: StickerAsset[]
  /** Copies of the full set to drop. Defaults to 1 below 640px wide and 2 above. */
  copies?: number
}

export const heroScene: StickerScene = { assets: stickerAssets, copies: 1 }

/**
 * A sticker's longest edge: a share of the window width, not of its container, so a coin is the same
 * size on every page that shows them. About 130px at 1440px wide and 60px on phones.
 */
const STICKER_SIZE = { viewportRatio: 0.09, min: 60, max: 140 }

const STEP = 1000 / 60
const TAP_MAX_MOVE = 6
const TAP_MAX_MS = 300
const THROW_POWER = 0.9
/** Sticker and floor springiness (was 0.45 and 0.05): stickers visibly rebound before settling. */
const BOUNCE = 0.72
const FLOOR_BOUNCE = 0.35

/** Physics quality. "mid" trades pixel ratio and solver passes for frame rate on weaker laptops. */
export type StickerQuality = "mid" | "high"
const QUALITY = {
  high: { maxDpr: 2, positionIterations: 8, velocityIterations: 6 },
  mid: { maxDpr: 1.5, positionIterations: 5, velocityIterations: 4 },
} as const
/** Last-resort solver settings used once the frame governor sees sustained slow frames. */
const MINIMAL_ITERATIONS = { positionIterations: 3, velocityIterations: 2 }
/** Longest settle fast-forward, in 60Hz steps (6s of simulated time). */
const MAX_FAST_FORWARD_STEPS = 360

/** Frame-time governor: ignores warm-up and hidden-tab gaps, then reports each window of mostly slow frames (under ~30fps). */
const WARMUP_FRAMES = 20
const WINDOW_FRAMES = 40
const SLOW_FRAME_MS = 34
const HIDDEN_GAP_MS = 250

function createFrameGovernor(onJank: () => void) {
  let seen = 0
  let frames = 0
  let slow = 0
  return (delta: number) => {
    if (delta > HIDDEN_GAP_MS || ++seen <= WARMUP_FRAMES) return
    frames++
    if (delta > SLOW_FRAME_MS) slow++
    if (frames < WINDOW_FRAMES) return
    const janky = slow / frames > 0.5
    frames = 0
    slow = 0
    if (janky) onJank()
  }
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

interface Sticker {
  body: Matter.Body
  img: HTMLImageElement
  w: number
  h: number
}
interface Sample {
  x: number
  y: number
  t: number
}

export async function loadMatter(): Promise<typeof Matter> {
  const mod = (await import("matter-js")) as unknown as { default?: typeof Matter } & typeof Matter
  return mod.default ?? mod
}

export function loadImages(assets: StickerAsset[] = stickerAssets): Promise<HTMLImageElement[]> {
  return Promise.all(
    assets.map(
      (asset) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image()
          img.decoding = "async"
          img.onload = () => resolve(img)
          img.onerror = () => reject(new Error("sticker image failed to load"))
          img.src = asset.src
        }),
    ),
  )
}

const stickerBase = () =>
  Math.min(STICKER_SIZE.max, Math.max(STICKER_SIZE.min, window.innerWidth * STICKER_SIZE.viewportRatio))

function spriteSize(assets: StickerAsset[], index: number, size: number) {
  const { width, height, hit } = assets[index]
  const k = size / Math.max(width, height)
  return {
    w: width * k,
    h: height * k,
    hitW: (hit?.width ?? width) * k,
    hitH: (hit?.height ?? height) * k,
  }
}

function drawSticker(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  angle: number,
  w: number,
  h: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.drawImage(img, -w / 2, -h / 2, w, h)
  ctx.restore()
}

function sizeCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, box: DOMRect, maxDpr = 2) {
  const dpr = Math.min(maxDpr, window.devicePixelRatio || 1)
  canvas.width = Math.floor(Math.max(1, box.width) * dpr)
  canvas.height = Math.floor(Math.max(1, box.height) * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

/** Reduced-motion / low-power path: the same stickers, at rest along the bottom, no physics. */
export function startStatic(
  images: HTMLImageElement[],
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  ctx: CanvasRenderingContext2D,
  scene: StickerScene = heroScene,
) {
  const render = () => {
    const box = container.getBoundingClientRect()
    sizeCanvas(canvas, ctx, box, 1.5)
    const base = stickerBase()
    images.forEach((img, i) => {
      const { w, h } = spriteSize(scene.assets, i, base)
      const x = ((i + 0.5) / images.length) * box.width
      const y = box.height - h / 2 - (i % 2) * h * 0.35
      drawSticker(ctx, img, x, y, (((i * 5) % 7) - 3) * 0.07, w, h)
    })
  }
  render()
  const ro = new ResizeObserver(render)
  ro.observe(container)
  return () => ro.disconnect()
}

/**
 * Stickers spawn above the top edge, fall, collide and settle. Drag to throw one;
 * tap a sticker to pop it, tap empty space for a small shockwave.
 * Touch keeps native vertical scrolling (touch-action: pan-y), so on touch devices
 * horizontal drags and taps interact and vertical swipes scroll the page.
 */
export function startPhysics(
  M: typeof Matter,
  images: HTMLImageElement[],
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  ctx: CanvasRenderingContext2D,
  scene: StickerScene = heroScene,
  quality: StickerQuality = "high",
) {
  const { assets } = scene
  const { Engine, Bodies, Body, Composite, Constraint, Query, Sleeping } = M
  const { maxDpr, positionIterations, velocityIterations } = QUALITY[quality]
  const engine = Engine.create({ enableSleeping: true, positionIterations, velocityIterations })
  engine.gravity.y = 1

  const stickers: Sticker[] = []
  let walls: Matter.Body[] = []
  let width = 1
  let height = 1
  let raf = 0
  let last = 0
  let acc = 0
  let visible = true
  let press: { x: number; y: number; t: number; hit: Matter.Body | null } | null = null
  let grab: { constraint: Matter.Constraint; body: Matter.Body; samples: Sample[] } | null = null

  const bodies = () => stickers.map((s) => s.body)
  const wake = (body: Matter.Body) => Sleeping.set(body, false)

  const buildWalls = () => {
    Composite.remove(engine.world, walls)
    const t = 200
    const opts = { isStatic: true, friction: 0.9, restitution: FLOOR_BOUNCE }
    walls = [
      Bodies.rectangle(width / 2, height + t / 2, width * 3, t, opts),
      Bodies.rectangle(-t / 2, 0, t, height * 6, opts),
      Bodies.rectangle(width + t / 2, 0, t, height * 6, opts),
    ]
    Composite.add(engine.world, walls)
  }

  const spawn = () => {
    const base = stickerBase()
    const copies = scene.copies ?? (width < 640 ? 1 : 2)
    const count = images.length * copies
    const order = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5)
    for (let i = 0; i < count; i++) {
      const idx = i % images.length
      const size = base
      const { w, h, hitW, hitH } = spriteSize(assets, idx, size)
      const x = ((i + 0.5) / count) * width + rand(-width * 0.04, width * 0.04)
      const y = -size * 0.6 - order[i] * size * 0.7 - rand(0, 120)
      const opts = {
        restitution: BOUNCE,
        friction: 0.25,
        frictionAir: 0.012,
        slop: 0.05,
        sleepThreshold: 40,
        angle: rand(-0.6, 0.6),
      }
      const body =
        assets[idx].shape === "circle"
          ? Bodies.circle(x, y, (Math.min(hitW, hitH) / 2) * 0.96, opts)
          : Bodies.rectangle(x, y, hitW * 0.86, hitH * 0.86, {
              ...opts,
              chamfer: { radius: Math.min(hitW, hitH) * 0.12 },
            })
      stickers.push({ body, img: images[idx], w, h })
    }
    Composite.add(engine.world, bodies())
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height)
    for (const s of stickers) drawSticker(ctx, s.img, s.body.position.x, s.body.position.y, s.body.angle, s.w, s.h)
  }

  const settled = () => !grab && stickers.every((s) => s.body.isSleeping)

  /** Runs the sim ahead off-screen until everything rests, so a struggling machine never watches the fall. */
  const fastForward = () => {
    for (let i = 0; i < MAX_FAST_FORWARD_STEPS && !stickers.every((s) => s.body.isSleeping); i++) {
      Engine.update(engine, STEP)
    }
  }

  let jankStage = 0
  const onJank = () => {
    if (jankStage === 0) {
      Object.assign(engine, MINIMAL_ITERATIONS)
      jankStage = 1
    } else if (!grab) {
      fastForward()
      markDegraded()
    }
  }
  const sampleFrame = createFrameGovernor(onJank)

  const tick = (now: number) => {
    raf = 0
    if (!visible) return
    sampleFrame(now - last)
    acc += Math.min(now - last, 34)
    last = now
    while (acc >= STEP) {
      Engine.update(engine, STEP)
      acc -= STEP
    }
    draw()
    if (!settled()) raf = requestAnimationFrame(tick)
  }

  const ensureLoop = () => {
    if (raf || !visible) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }

  const resize = () => {
    const box = container.getBoundingClientRect()
    width = Math.max(1, box.width)
    height = Math.max(1, box.height)
    sizeCanvas(canvas, ctx, box, maxDpr)
    buildWalls()
    for (const s of stickers) {
      const { x, y } = s.body.position
      const cx = Math.min(Math.max(x, s.w / 2), width - s.w / 2)
      const cy = Math.min(y, height - s.h / 2)
      if (cx !== x || cy !== y) {
        Body.setPosition(s.body, { x: cx, y: cy })
        wake(s.body)
      }
    }
    ensureLoop()
  }

  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const bodyAt = (p: { x: number; y: number }) => Query.point(bodies(), p).at(-1) ?? null

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    const p = local(e)
    const hit = bodyAt(p)
    press = { x: p.x, y: p.y, t: performance.now(), hit }
    if (!hit) return
    wake(hit)
    const constraint = Constraint.create({
      pointA: p,
      bodyB: hit,
      pointB: { x: p.x - hit.position.x, y: p.y - hit.position.y },
      stiffness: 0.18,
      damping: 0.1,
      length: 0,
    })
    Composite.add(engine.world, constraint)
    grab = { constraint, body: hit, samples: [{ ...p, t: performance.now() }] }
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = "grabbing"
    ensureLoop()
  }

  const onMove = (e: PointerEvent) => {
    const p = local(e)
    if (grab) {
      grab.constraint.pointA = p
      grab.samples.push({ ...p, t: performance.now() })
      if (grab.samples.length > 6) grab.samples.shift()
      return
    }
    if (e.pointerType === "mouse") canvas.style.cursor = bodyAt(p) ? "grab" : "default"
  }

  const onUp = (e: PointerEvent) => {
    const p = local(e)
    const now = performance.now()
    const wasTap = !!press && Math.hypot(p.x - press.x, p.y - press.y) < TAP_MAX_MOVE && now - press.t < TAP_MAX_MS

    if (grab) {
      Composite.remove(engine.world, grab.constraint)
      const first = grab.samples[0]
      const lastSample = grab.samples[grab.samples.length - 1]
      const dt = lastSample.t - first.t
      if (wasTap) {
        Body.setVelocity(grab.body, { x: rand(-4, 4), y: -rand(11, 15) })
        Body.setAngularVelocity(grab.body, rand(-0.18, 0.18))
      } else if (dt > 0 && now - lastSample.t < 120) {
        const clamp = (v: number) => Math.max(-35, Math.min(35, v))
        Body.setVelocity(grab.body, {
          x: clamp(((lastSample.x - first.x) / dt) * STEP * THROW_POWER),
          y: clamp(((lastSample.y - first.y) / dt) * STEP * THROW_POWER),
        })
      }
      grab = null
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      canvas.style.cursor = e.pointerType === "mouse" && bodyAt(p) ? "grab" : "default"
    } else if (wasTap && press && !press.hit) {
      const radius = stickerBase() * 3.2
      for (const s of stickers) {
        const dx = s.body.position.x - p.x
        const dy = s.body.position.y - p.y
        const d = Math.hypot(dx, dy)
        if (d >= radius || d === 0) continue
        const force = 14 * (1 - d / radius)
        wake(s.body)
        Body.setVelocity(s.body, {
          x: s.body.velocity.x + (dx / d) * force,
          y: s.body.velocity.y + (dy / d) * force - force * 0.3,
        })
      }
    }
    press = null
    ensureLoop()
  }

  const onCancel = (e: PointerEvent) => {
    if (grab) {
      Composite.remove(engine.world, grab.constraint)
      grab = null
    }
    press = null
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    canvas.style.cursor = "default"
    ensureLoop()
  }

  resize()
  spawn()
  ensureLoop()

  const ro = new ResizeObserver(resize)
  ro.observe(container)
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) ensureLoop()
  })
  io.observe(container)

  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerup", onUp)
  canvas.addEventListener("pointercancel", onCancel)

  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    canvas.removeEventListener("pointerdown", onDown)
    canvas.removeEventListener("pointermove", onMove)
    canvas.removeEventListener("pointerup", onUp)
    canvas.removeEventListener("pointercancel", onCancel)
    Composite.clear(engine.world, false)
    Engine.clear(engine)
  }
}
