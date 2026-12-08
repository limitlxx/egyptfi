import { cn } from "@/lib/utils"
import { getPaymentStatusView, type StatusTone } from "@/lib/payment-status"

const toneClasses: Record<StatusTone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-destructive-soft text-destructive-text",
  neutral: "bg-muted text-muted-foreground",
}

interface StatusPillProps {
  status: string | null | undefined
  /** `pill` is the filled table chip, `text` is the compact coloured label used on mobile. */
  variant?: "pill" | "text"
  className?: string
}

/** Payment status as text plus colour, never colour alone. */
export function StatusPill({ status, variant = "pill", className }: StatusPillProps) {
  const { label, tone } = getPaymentStatusView(status)
  const text = variant === "text"
  return (
    <span
      className={cn(
        text
          ? cn("text-sm", toneClasses[tone].split(" ")[1])
          : cn("inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2 text-base", toneClasses[tone]),
        className,
      )}
    >
      {label}
    </span>
  )
}
