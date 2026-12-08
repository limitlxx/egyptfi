import { AlertTriangle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmailSessionNoticeProps {
  email: string
  error: string | null
  onRetry: () => void
  onUseAnotherEmail: () => void
}

/** What is happening with the email sign-in that brought the visitor here, and what to do if it failed. */
export function EmailSessionNotice({ email, error, onRetry, onUseAnotherEmail }: EmailSessionNoticeProps) {
  if (!error) {
    return (
      <div role="status" className="mb-4 flex items-center gap-3 rounded-lg bg-info-soft p-4 text-sm text-foreground">
        <Loader2 className="size-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
        <p className="min-w-0 break-words">Signing you in as {email}…</p>
      </div>
    )
  }

  return (
    <div role="alert" className="mb-4 rounded-lg bg-destructive-soft p-4 text-sm text-destructive-text">
      <div className="flex items-start gap-3">
        <AlertTriangle className="size-5 shrink-0" aria-hidden />
        <div className="min-w-0 break-words">
          <p className="font-medium">We couldn&apos;t open the dashboard for {email}</p>
          <p className="mt-1">{error}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" className="min-h-11" onClick={onRetry}>
          Try again
        </Button>
        <Button size="sm" variant="outline" className="min-h-11 text-foreground" onClick={onUseAnotherEmail}>
          Use a different email
        </Button>
      </div>
    </div>
  )
}
