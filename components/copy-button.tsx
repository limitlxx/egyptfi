"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface CopyButtonProps {
  value: string
  /** Names what is copied, for the accessible label and the toast: "payment link". */
  what: string
  className?: string
}

const RESET_MS = 2000

/** Icon button that copies `value`. The icon swaps to a check for two seconds and a toast confirms it. */
export function CopyButton({ value, what, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      toast.error(`Couldn't copy the ${what}. Select it and copy it by hand.`)
      return
    }
    setCopied(true)
    toast.success(`Copied the ${what}`)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), RESET_MS)
  }

  const Icon = copied ? Check : Copy
  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? `Copied the ${what}` : `Copy the ${what}`}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  )
}
