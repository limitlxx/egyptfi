"use client"

import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { RotatedKey } from "@/lib/api-keys"

interface NewSecretDialogProps {
  /** "Live" or "Test". */
  label: string
  /** The new key pair, or null when the dialog is closed. The secret lives only in this prop and is dropped on close. */
  issued: RotatedKey | null
  onClose: () => void
}

function Value({ title, value, what }: { title: string; value: string; what: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{title}</p>
      <div className="mt-1 flex items-center gap-1 rounded-2xl bg-surface py-1 pl-4 pr-1">
        <code className="min-w-0 flex-1 select-all break-all font-sans text-sm text-foreground">{value}</code>
        <CopyButton value={value} what={what} />
      </div>
    </div>
  )
}

/**
 * The one place a new secret key is shown. It is only on screen while this dialog is open, so it cannot be
 * dismissed by a stray click outside; the button is the deliberate "I have saved it".
 */
export function NewSecretDialog({ label, issued, onClose }: NewSecretDialogProps) {
  const lower = label.toLowerCase()
  return (
    <Dialog open={issued !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-medium">Your new {lower} key</DialogTitle>
          <DialogDescription>
            Copy the secret key now and keep it somewhere safe. For your security we show it only once, and we cannot
            show it again.
          </DialogDescription>
        </DialogHeader>
        {issued && (
          <div className="space-y-4">
            <Value title="Public key" value={issued.publicKey} what={`new ${lower} public key`} />
            <Value title="Secret key" value={issued.secretKey} what={`new ${lower} secret key`} />
          </div>
        )}
        <DialogFooter>
          <Button className="min-h-11 rounded-full px-6" onClick={onClose}>
            I&apos;ve saved it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
