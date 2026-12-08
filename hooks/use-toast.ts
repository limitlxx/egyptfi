"use client"

import type { ReactNode } from "react"
import { toast as sonnerToast } from "sonner"

/**
 * Compatibility adapter: keeps the shadcn `useToast()` call shape
 * (`toast({ title, description, variant })`) but renders through sonner,
 * the project's single toast system (see .claude/rules/architecture.md).
 * Prefer `import { toast } from "sonner"` in new code.
 */

type ToastVariant = "default" | "destructive"

export interface ToastOptions {
  title?: ReactNode
  description?: ReactNode
  variant?: ToastVariant
  duration?: number
}

// Kept so components/ui/toaster.tsx (legacy, unmounted) still type-checks.
export interface LegacyToast extends ToastOptions {
  id: string
  action?: ReactNode
}

function toast({ title, description, variant = "default", duration }: ToastOptions) {
  const message = title ?? description ?? ""
  const options = {
    description: title ? description : undefined,
    duration,
  }
  const id =
    variant === "destructive"
      ? sonnerToast.error(message, options)
      : sonnerToast(message, options)

  return {
    id: String(id),
    dismiss: () => sonnerToast.dismiss(id),
  }
}

function useToast() {
  return {
    toast,
    dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
    toasts: [] as LegacyToast[],
  }
}

export { useToast, toast }
