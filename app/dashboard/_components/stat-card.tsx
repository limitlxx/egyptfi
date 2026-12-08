import type { ComponentType, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  /** The headline figure. Pass a node so callers can animate it. */
  value: ReactNode
  caption: ReactNode
  isLoading?: boolean
  /** Shown instead of the figure when the data failed to load. */
  error?: string | null
  onRetry?: () => void
  /** Shown instead of the figure when the user has to do something before there is one. */
  prompt?: { message: string; actionLabel: string; onAction: () => void }
  className?: string
}

/** Overview metric: label and icon on top, figure below, one line of context. */
export function StatCard({
  label,
  icon: Icon,
  value,
  caption,
  isLoading,
  error,
  onRetry,
  prompt,
  className,
}: StatCardProps) {
  return (
    <section
      aria-label={label}
      className={cn(
        "flex flex-col gap-4 rounded-[20px] border border-hairline bg-card p-4 md:gap-5 md:p-5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-normal text-foreground md:text-lg md:text-copy-tertiary">{label}</h2>
        <Icon className="size-6 shrink-0 text-copy-secondary" aria-hidden />
      </div>
      {isLoading ? (
        <div className="space-y-3" role="status" aria-busy="true">
          <span className="sr-only">Loading {label}</span>
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      ) : prompt ? (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground md:text-sm">{prompt.message}</p>
          <Button className="min-h-11 w-full rounded-full px-2 md:w-auto md:px-5" onClick={prompt.onAction}>
            {prompt.actionLabel}
          </Button>
        </div>
      ) : error ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-destructive-text">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="min-h-11 text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="font-display text-2xl font-semibold text-foreground md:text-[35px] md:leading-[normal]">
            {value}
          </p>
          <p className="text-xs text-muted-foreground md:text-sm">{caption}</p>
        </div>
      )}
    </section>
  )
}
