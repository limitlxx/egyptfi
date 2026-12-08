"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { TIERS } from "@/lib/verification"

interface TierListProps {
  /** The merchant's current tier, when the backend reports one. */
  currentTier: number | null
}

/**
 * The five tiers from Figma. Each opens to what it asks for. Where the design shows no requirements the panel says
 * so instead of inventing some. Tiers are information here: the one verification flow that exists is started from the
 * banner above, because there is no separate flow per tier yet.
 */
export function TierList({ currentTier }: TierListProps) {
  return (
    <section aria-labelledby="tiers-heading" className="rounded-3xl bg-surface px-6 py-2 md:px-8">
      <h2 id="tiers-heading" className="sr-only">
        Verification tiers
      </h2>
      <Accordion type="single" collapsible>
        {TIERS.map((tier) => (
          <AccordionItem key={tier.level} value={`tier-${tier.level}`} className="border-hairline">
            <AccordionTrigger className="min-h-11 items-center gap-4 py-5 hover:no-underline">
              <span className="flex min-w-0 flex-1 items-center gap-4 text-left">
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warning font-display text-base text-background md:size-12 md:text-xl"
                >
                  {tier.level}
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-base font-normal text-foreground md:text-xl">
                    Tier {tier.level} — {tier.title}
                    {currentTier === tier.level && (
                      <span className="ml-2 text-sm font-normal text-muted-foreground">Your tier</span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm font-normal text-muted-foreground">{tier.capacity}</span>
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-6 pl-12 md:pl-16">
              {tier.requirements ? (
                <>
                  <p className="text-sm text-muted-foreground">This tier asks for:</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-foreground">
                    {tier.requirements.map((requirement) => (
                      <li key={requirement}>{requirement}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">The requirements for this tier haven&apos;t been published yet.</p>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
