"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Check, Hourglass, Send, Wallet, X } from "lucide-react"
import type { ComponentType } from "react"
import { cn } from "@/lib/utils"
import { transition } from "@/lib/motion"

export type TxStep = "sign" | "submit" | "confirming" | "done"

type StepState = "complete" | "active" | "pending" | "failed"

interface StepDefinition {
  id: TxStep
  label: string
  detail: string
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>
}

const STEPS: readonly StepDefinition[] = [
  { id: "sign", label: "Approve in your wallet", detail: "Check the amount and recipient, then approve.", icon: Wallet },
  { id: "submit", label: "Sending", detail: "Your request is being sent to the network.", icon: Send },
  { id: "confirming", label: "Confirming", detail: "Waiting for the network to confirm. This usually takes under a minute.", icon: Hourglass },
  { id: "done", label: "Done", detail: "The transaction is confirmed.", icon: Check },
]

const STATE_TEXT: Record<StepState, string> = {
  complete: "Completed",
  active: "In progress",
  pending: "Not started",
  failed: "Failed",
}

const stateClasses: Record<StepState, string> = {
  complete: "bg-success-soft text-success",
  active: "bg-primary text-primary-foreground",
  pending: "bg-muted text-muted-foreground",
  failed: "bg-destructive-soft text-destructive-text",
}

interface TxProgressProps {
  /** The step the transaction is on now. `done` marks every step complete. */
  step: TxStep
  /** Set when the transaction stopped. Names the step that failed; later steps stay not started. */
  failedAt?: TxStep
  /** Plain-language reason and next step, shown under the failed step. */
  error?: string
  className?: string
}

function stateOf(index: number, current: number, failedIndex: number): StepState {
  if (failedIndex === index) return "failed"
  if (failedIndex !== -1) return index < failedIndex ? "complete" : "pending"
  if (index < current || current === STEPS.length - 1) return "complete"
  return index === current ? "active" : "pending"
}

/**
 * Money-action progress: wallet prompt, submitted, confirming, done. Every step has an icon, a label and a
 * text status, so state is never carried by colour or motion alone. The only motion is a short icon swap
 * (transform and opacity); nothing loops, in line with the payment-path rule in ui-motion.md.
 */
export function TxProgress({ step, failedAt, error, className }: TxProgressProps) {
  const current = STEPS.findIndex((s) => s.id === step)
  const failedIndex = failedAt ? STEPS.findIndex((s) => s.id === failedAt) : -1
  const announced =
    failedIndex !== -1
      ? `${STEPS[failedIndex].label} failed. ${error ?? ""}`.trim()
      : `${STEPS[current].label}: ${STATE_TEXT[stateOf(current, current, -1)].toLowerCase()}`

  return (
    <div className={className}>
      <p role="status" aria-live="polite" className="sr-only">
        {announced}
      </p>
      <ol aria-label="Transaction progress" className="space-y-1">
        {STEPS.map((s, index) => {
          const state = stateOf(index, current, failedIndex)
          const Icon = state === "failed" ? X : state === "complete" ? Check : s.icon
          return (
            <li key={s.id} className="flex gap-4" aria-current={state === "active" ? "step" : undefined}>
              <div className="flex flex-col items-center">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", stateClasses[state])}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`${s.id}-${state}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={transition.fast}
                      className="flex"
                    >
                      <Icon className="size-5" aria-hidden />
                    </motion.span>
                  </AnimatePresence>
                </span>
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className={cn("my-1 w-px grow min-h-4", state === "complete" ? "bg-success" : "bg-hairline")}
                  />
                )}
              </div>
              <div className="min-w-0 pb-4">
                <p className={cn("text-base font-medium", state === "pending" ? "text-muted-foreground" : "text-foreground")}>
                  {s.label}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">{STATE_TEXT[state]}</span>
                </p>
                {state === "active" && <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>}
                {state === "failed" && error && <p className="mt-1 text-sm text-destructive-text">{error}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
