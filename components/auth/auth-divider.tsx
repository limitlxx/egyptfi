import type { ReactNode } from "react"

/** "Or sign up with" rule: two hairlines around a muted label. */
export function AuthDivider({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-3">
      <span aria-hidden className="h-[0.6px] flex-1 bg-input" />
      <span className="whitespace-nowrap font-sans text-sm text-muted-foreground">{children}</span>
      <span aria-hidden className="h-[0.6px] flex-1 bg-input" />
    </div>
  )
}
