"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { FadeIn } from "@/components/motion/fade-in"
import { Float } from "@/components/motion/float"
import { Tilt } from "@/components/motion/tilt"
import { cn } from "@/lib/utils"
import { revealViewport, spring, transition } from "@/lib/motion"

interface TreasuryProps {
  onGetStarted: () => void
}

/** Figma geometry for the right-hand composition, in px inside a 720x667 area. */
const AREA_W = 720
const AREA_H = 667

const tiles = [
  { tint: "bg-tint-peach", x: 86, y: 124, w: 227, h: 146 },
  { tint: "bg-tint-lavender", x: 86, y: 331, w: 227, h: 146 },
  { tint: "bg-tint-mint", x: 365, y: 124, w: 227, h: 146 },
  { tint: "bg-tint-gold", x: 315, y: 331, w: 355, h: 235 },
]

const pct = (value: number, total: number) => `${(value / total) * 100}%`

export function Treasury({ onGetStarted }: TreasuryProps) {
  return (
    <section id="treasury" className="overflow-clip bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-[1440px] md:grid-cols-2 md:px-[100px]">
        <FadeIn className="flex flex-col justify-between gap-12 px-6 py-16 md:min-h-[667px] md:p-[30px] md:py-[130px]">
          <div className="flex flex-col gap-[30px]">
            <h2 className="font-display text-xl font-bold md:text-2xl">
              Idle funds shouldn&apos;t just sit there
            </h2>
            <p className="font-body text-base text-ink-muted md:text-xl md:leading-[34px]">
              Most payment gateways stop the moment you&apos;re paid. EgyptFi keeps going, separating your available,
              pending, and treasury balances clearly, so allocating eligible idle funds is a deliberate choice, never a
              default.
            </p>
          </div>
          <motion.button
            type="button"
            onClick={onGetStarted}
            aria-label="Get started"
            className="flex size-[60px] items-center justify-center self-start rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-foreground"
            whileHover={{ scale: 1.1, rotate: 8 }}
            whileTap={{ scale: 0.94 }}
            transition={transition.fast}
          >
            <Image
              src="/landing/icons/arrow-down-right-lg.svg"
              alt=""
              width={60}
              height={60}
              aria-hidden
              className="-rotate-90"
            />
          </motion.button>
        </FadeIn>

        <div aria-hidden className="relative mx-auto mb-12 aspect-[720/667] w-full overflow-hidden md:mb-0">
          {tiles.map((tile, i) => (
            <motion.div
              key={tile.tint}
              className={cn("absolute rounded-[16px] md:rounded-[30px]", tile.tint)}
              style={{
                left: pct(tile.x, AREA_W),
                top: pct(tile.y, AREA_H),
                width: pct(tile.w, AREA_W),
                height: pct(tile.h, AREA_H),
              }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={revealViewport}
              transition={{ ...spring, delay: 0.1 + i * 0.1 }}
            />
          ))}
          <motion.div
            className="absolute"
            style={{
              left: pct(86, AREA_W),
              top: pct(88, AREA_H),
              width: pct(660, AREA_W),
              height: pct(631, AREA_H),
            }}
            initial={{ opacity: 0, x: 60, rotate: 4 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={revealViewport}
            transition={{ ...transition.slow, delay: 0.45 }}
          >
            <Float className="h-full w-full" delay={0.8}>
              <Tilt className="h-full w-full">
                <Image
                  src="/landing/treasury-vault.webp"
                  alt=""
                  width={1283}
                  height={1226}
                  sizes="(min-width: 1280px) 600px, (min-width: 768px) 45vw, 90vw"
                  className="h-full w-full max-w-none object-cover"
                />
              </Tilt>
            </Float>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
