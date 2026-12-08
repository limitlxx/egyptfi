"use client"

import { forwardRef, useId, type ComponentProps, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { transition } from "@/lib/motion"

interface FloatingFieldProps extends Omit<ComponentProps<"input">, "placeholder" | "ref"> {
  label: string
  icon?: ReactNode
  /** Validation or server message. Shown under the field and announced. */
  error?: string | null
}

/**
 * Pill text field from the Figma "EMAIL" component.
 *  - inactive: the label sits inside the pill, vertically centred
 *  - focused or filled ("typing"): the label shrinks onto the top border, cutting a notch in it
 *  - error: destructive border plus a message with an icon (never colour alone)
 * The label moves with `transform` only. The 10px above the pill is always reserved for the floated
 * label so the layout does not jump when it moves.
 */
export const FloatingField = forwardRef<HTMLInputElement, FloatingFieldProps>(function FloatingField(
  { label, icon, error, id, className, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  return (
    <div className={cn("w-full", className)}>
      <div className="relative pt-2.5 [--field-h:48px]">
        <input
          ref={ref}
          id={inputId}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "peer block h-[var(--field-h)] w-full rounded-full border-[0.6px] border-input bg-transparent px-5 font-inter text-base text-foreground outline-none md:text-sm",
            "transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
            "focus:border-ring focus:ring-[3px] focus:ring-ring/10",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error && "border-destructive focus:border-destructive focus:ring-destructive/15",
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={cn(
            "pointer-events-none absolute left-0 top-2.5 flex origin-left items-center gap-1 whitespace-nowrap bg-[var(--auth-bg)] px-1 font-inter text-sm text-muted-foreground",
            "transition-transform duration-150 motion-reduce:transition-none",
            "[transform:translate(16px,calc(var(--field-h)/2_-_50%))]",
            "peer-focus:[transform:translate(16px,-50%)_scale(0.85)]",
            "peer-[:not(:placeholder-shown)]:[transform:translate(16px,-50%)_scale(0.85)]",
          )}
        >
          {icon}
          {label}
        </label>
      </div>

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={transition.fast}
            className="mt-2 flex items-start gap-2 px-5 font-inter text-sm text-destructive"
          >
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
})
