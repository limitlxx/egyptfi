"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { FadeIn } from "@/components/motion/fade-in"
import { Stagger, StaggerItem } from "@/components/motion/stagger"
import { transition } from "@/lib/motion"

const cards = [
  {
    icon: "arrows-clockwise",
    title: "Cross-network acceptance",
    body: "Accept multiple assets, settle in one standardized asset—no wallet juggling.",
  },
  {
    icon: "currency-circle-dollar",
    title: "USDC settlement on Starknet",
    body: "Every payment settles in USDC, reducing exposure to price swings.",
  },
  {
    icon: "bank",
    title: "Merchant treasury",
    body: "Manage your digital funds from one centralized web-based treasury.",
  },
  {
    icon: "chart-line",
    title: "Idle-fund optimization",
    body: "Allocate eligible idle funds to approved, transparent, risk-disclosed products.",
  },
  {
    icon: "shield",
    title: "Privacy-first",
    body: "Minimized data, controlled access, and full KYC, AML/CFT, and sanctions compliance.",
  },
  {
    icon: "seal-check",
    title: "Progressive verification",
    body: "Verify only when needed for higher transaction limits.",
  },
]

export function WhyEgyptfi() {
  return (
    <section id="why-egyptfi" className="bg-background px-4 py-16 md:px-[100px] md:py-[100px]">
      <FadeIn className="mx-auto flex max-w-[787px] flex-col items-center gap-2.5 text-center">
        <p className="font-body text-base text-copy-secondary md:text-xl">Why EgyptFi?</p>
        <h2 className="font-display text-xl font-medium text-foreground md:text-2xl">
          Built to remove blockchain complexity, not hide it badly
        </h2>
      </FadeIn>

      <Stagger
        stagger={0.08}
        className="mx-auto mt-12 grid max-w-[1150px] gap-6 sm:grid-cols-2 lg:mt-[60px] lg:grid-cols-3 lg:gap-10"
      >
        {cards.map((card) => (
          <StaggerItem key={card.title}>
            <motion.article
              className="flex h-full min-h-[189px] flex-col justify-center gap-4 rounded-2xl bg-muted p-[30px]"
              whileHover={{ y: -4 }}
              transition={transition.fast}
            >
              <div className="flex items-center gap-2.5">
                <Image
                  src={`/landing/icons/${card.icon}.svg`}
                  alt=""
                  width={24}
                  height={24}
                  aria-hidden
                  className="shrink-0 dark:invert"
                />
                <h3 className="font-display text-lg font-medium text-foreground">{card.title}</h3>
              </div>
              <p className="font-body text-sm text-muted-foreground">{card.body}</p>
            </motion.article>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
