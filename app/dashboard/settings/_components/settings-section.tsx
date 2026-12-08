import type { ReactNode } from "react"
import { TriangleAlert } from "lucide-react"

interface SettingsSectionProps {
  id: string
  title: string
  description: string
  error?: string | null
  children: ReactNode
}

/** One settings card, matching the API keys card: heading, one line of context, then the controls. */
export function SettingsSection({ id, title, description, error, children }: SettingsSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 rounded-3xl border border-hairline p-6 md:p-8">
      <h2 id={`${id}-heading`} className="font-display text-xl font-medium text-foreground">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      {error && (
        <p role="alert" className="mt-4 flex items-start gap-3 rounded-2xl bg-destructive-soft px-5 py-4 text-sm text-destructive-text">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  )
}

/** Save button with the unsaved state written out, so it never depends on colour or position alone. */
export function SaveRow({ isDirty, isSaving, label }: { isDirty: boolean; isSaving: boolean; label: string }) {
  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
      <p role="status" className="text-sm text-muted-foreground">
        {isDirty && !isSaving ? "Unsaved changes" : ""}
      </p>
      <button
        type="submit"
        disabled={!isDirty || isSaving}
        className="min-h-11 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
      >
        {isSaving ? "Saving…" : label}
      </button>
    </div>
  )
}
