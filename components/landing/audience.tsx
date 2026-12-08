"use client"

import Image from "next/image"
import { FadeIn } from "@/components/motion/fade-in"
import { Marquee } from "@/components/motion/marquee"

const rowOne = [
  "Online marketplaces",
  "Digital educators",
  "SaaS companies",
  "Digital agencies",
  "Cross-border service providers",
  "Digital agencies",
  "Online consultants",
]

const rowTwo = [
  "Cross-border service providers",
  "Digital educators",
  "Online marketplaces",
  "SaaS companies",
  "Digital agencies",
  "Digital agencies",
  "Online consultants",
]

function Pills({ items }: { items: string[] }) {
  return (
    <>
      {items.map((label, i) => (
        <span
          key={`${label}-${i}`}
          className="shrink-0 whitespace-nowrap rounded-[40px] border border-muted-foreground/50 p-5 font-body text-base text-muted-foreground"
        >
          {label}
        </span>
      ))}
    </>
  )
}

export function Audience() {
  return (
    <section id="who-its-for" className="relative overflow-hidden bg-surface px-4 py-16 md:px-[100px] md:py-[100px]">
      <Image
        src="/landing/icons/ellipse-8.svg"
        alt=""
        width={265}
        height={193}
        aria-hidden
        className="pointer-events-none absolute left-[3.3%] top-[48%] hidden md:block"
      />
      <Image
        src="/landing/icons/ellipse-9.svg"
        alt=""
        width={265}
        height={193}
        aria-hidden
        className="pointer-events-none absolute right-[3.3%] top-[48%] hidden rotate-180 -scale-y-100 md:block"
      />

      <FadeIn className="relative mx-auto flex max-w-[787px] flex-col items-center gap-2.5 text-center">
        <p className="font-body text-base text-copy-secondary md:text-xl">Who it&apos;s for</p>
        <h2 className="font-display text-xl font-medium text-foreground md:text-2xl">
          Built for digitally native Nigerian businesses
        </h2>
        <p className="font-body text-base font-light text-copy-subtle md:text-lg">
          Especially ones already serving customers who prefer to pay in digital assets.
        </p>
      </FadeIn>

      <div className="relative mx-auto mt-12 flex max-w-[1130px] flex-col gap-[30px] md:mt-16">
        <Marquee speed={36}>
          <Pills items={rowOne} />
        </Marquee>
        <Marquee speed={36} reverse>
          <Pills items={rowTwo} />
        </Marquee>
      </div>
    </section>
  )
}
