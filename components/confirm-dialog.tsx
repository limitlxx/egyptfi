"use client"

import type { ReactNode } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Say what happens and what stops working, before the user commits. */
  description: ReactNode
  /** Label the action by its verb and object, for example "Regenerate key" or "Withdraw 25 USDC". */
  confirmLabel: string
  onConfirm: () => void | Promise<void>
  /** Keeps the dialog open and the action disabled while the confirmed work runs, so it cannot double submit. */
  isPending?: boolean
  /** Styles the action as destructive. Use for deletes and anything that cannot be undone. */
  destructive?: boolean
  cancelLabel?: string
}

/**
 * Confirmation for irreversible actions, on Radix AlertDialog: focus is trapped and restored,
 * Escape and the cancel button close it. The confirm button is a plain Button (not AlertDialogAction)
 * so the dialog stays open until the caller closes it, which lets `isPending` show progress.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  isPending = false,
  destructive = false,
  cancelLabel = "Cancel",
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>{description}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending} className="min-h-11">
            {cancelLabel}
          </AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            className="min-h-11"
            disabled={isPending}
            aria-busy={isPending}
            onClick={() => void onConfirm()}
          >
            {isPending ? "Working…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
