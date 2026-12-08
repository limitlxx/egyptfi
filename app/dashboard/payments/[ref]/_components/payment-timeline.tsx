import { Check, Clock, X } from "lucide-react"
import type { ComponentType } from "react"
import { cn } from "@/lib/utils"
import { getPaymentStatusView } from "@/lib/payment-status"
import { formatDateTime } from "@/lib/format"

type StepState = "complete" | "active" | "failed"

interface Step {
  title: string
  detail?: string
  state: StepState
}

const ICONS: Record<StepState, ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  complete: Check,
  active: Clock,
  failed: X,
}

const STATE_CLASSES: Record<StepState, string> = {
  complete: "bg-success-soft text-success",
  active: "bg-warning-soft text-warning",
  failed: "bg-destructive-soft text-destructive-text",
}

const STATE_TEXT: Record<StepState, string> = { complete: "Done", active: "In progress", failed: "Failed" }

/** What the API tells us: it creates the link, then the payment ends up settled, failed or still waiting. */
function buildSteps(status: string | null | undefined, created: string | null | undefined): Step[] {
  const steps: Step[] = [{ title: "Payment link created", detail: formatDateTime(created) || undefined, state: "complete" }]
  const { tone } = getPaymentStatusView(status)
  if (tone === "success") steps.push({ title: "Paid and settled", state: "complete" })
  else if (tone === "warning") steps.push({ title: "Waiting for your customer to pay", state: "active" })
  else if (tone === "destructive") steps.push({ title: "Payment failed or was blocked", state: "failed" })
  return steps
}

/** Status as steps with an icon and a word each, so the result never depends on colour. */
export function PaymentTimeline({ status, created }: { status: string | null | undefined; created: string | null | undefined }) {
  const steps = buildSteps(status, created)
  return (
    <ol aria-label="Payment progress" className="space-y-1">
      {steps.map((step, index) => {
        const Icon = ICONS[step.state]
        return (
          <li key={step.title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", STATE_CLASSES[step.state])}>
                <Icon className="size-5" aria-hidden />
              </span>
              {index < steps.length - 1 && <span aria-hidden className="my-1 min-h-4 w-px grow bg-hairline" />}
            </div>
            <div className="min-w-0 pb-4">
              <p className="text-base font-medium text-foreground">
                {step.title}
                <span className="ml-2 text-sm font-normal text-muted-foreground">{STATE_TEXT[step.state]}</span>
              </p>
              {step.detail && <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
