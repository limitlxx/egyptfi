"use client";

import Image from "next/image";
import { CtaButton, ctaCompactClass } from "@/components/landing/cta-button";
import { StickerWall } from "@/components/landing/sticker-wall";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

interface HeroProps {
  onGetStarted: () => void;
}

/**
 * Hero = sticker wall (canvas) with the headline, subtitle and CTA on top.
 * Text specs from Figma (1440 frame):
 *  - heading: Manrope Bold 50px in Figma (one step down: 36px on desktop), #444 (--hero-title), block 911px wide, normal line height
 *  - subtitle: Open Sans Regular 30px, #5d5c5c (--hero-subtitle), 924px wide, normal line height
 *  - CTA: Inter Regular 16px, white on #1a1c20, 215x80 pill
 *  - gaps: 56px heading to subtitle, 56px subtitle to CTA; sparkle 50px left of the heading
 * The text layer ignores pointer events so stickers behind it stay draggable; only the CTA is clickable.
 * The text block is centred in the hero (top padding offsets the overlaid nav; larger bottom padding lifts it slightly above true centre). The nav is fixed over it (components/landing/landing-nav.tsx).
 */
export function Hero({ onGetStarted }: HeroProps) {
  return (
    <section className="relative h-[100svh] max-h-[900px] min-h-[640px] flex items-center justify-center overflow-clip bg-background pb-24 pt-12 md:pb-[190px] md:pt-[110px]">
      <StickerWall className="absolute inset-0" />

      <Stagger
        stagger={0.12}
        className="pointer-events-none relative z-10 mx-auto flex max-w-[1240px] flex-col items-center gap-8 px-4 md:gap-14 md:px-[100px]"
      >
        <StaggerItem className="flex flex-col items-center md:flex-row md:items-start">
          <Image
            src="/landing/icons/sparkle.svg"
            alt=""
            width={50}
            height={50}
            aria-hidden
            className="size-9 shrink-0 md:size-[50px] dark:invert"
          />
          <h1 className="max-w-[911px] text-center font-display text-xl font-bold leading-[normal] text-hero-title sm:text-2xl md:text-3xl lg:text-4xl">
            Accept crypto payments. Get paid in USDC.
          </h1>
        </StaggerItem>

        <StaggerItem>
          <p className="max-w-[924px] text-center font-sans text-base font-normal leading-[normal] text-hero-subtitle md:text-xl lg:text-2xl">
            Let customers pay with crypto while you receive your funds in USDC,
            all from one place.
          </p>
        </StaggerItem>

        <StaggerItem className="pointer-events-auto">
          <CtaButton onClick={onGetStarted} className={ctaCompactClass}>
            Get Started
          </CtaButton>
        </StaggerItem>
      </Stagger>
    </section>
  );
}
