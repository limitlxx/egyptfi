import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Classes for the text control inside a `NotchedField`: a pill outline with room for the notched label. */
export const notchedControlClass =
  "h-[86px] w-full rounded-[36px] border border-input bg-transparent px-8 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-60"

/** The `aria-describedby` value for a control wrapped in `NotchedField`. */
export function describedBy(id: string, { hint, error }: { hint?: boolean; error?: boolean }): string | undefined {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

interface NotchedFieldProps {
  /** Id of the control inside; the label points at it. */
  id: string
  label: string
  hint?: ReactNode
  /** Plain-language message. Replaces the hint while set. */
  error?: string
  className?: string
  children: ReactNode
}

/**
 * Figma's outlined field: the label sits on the top border. It is a real `<label>`, always visible
 * (never placeholder-only). The hint or error sits under the control, tied to it by `describedBy`.
 */
export function NotchedField({ id, label, hint, error, className, children }: NotchedFieldProps) {
  return (
    <div className={className}>
      <div className="relative">
        {children}
        <label
          htmlFor={id}
          className="absolute left-7 top-0 -translate-y-1/2 bg-background px-2.5 text-sm text-muted-foreground"
        >
          {label}
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className={cn("mt-2 px-8 text-sm text-destructive-text")}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 px-8 text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
