import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  /** Says what is searched, for screen readers. The placeholder alone is not a label. */
  label: string
  className?: string
}

/** The pill search used above dashboard lists: magnifier, 56 px tall (64 px from md), ink focus ring. */
export function SearchField({ value, onChange, placeholder, label, className }: SearchFieldProps) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <Search
        className="pointer-events-none absolute left-5 top-1/2 size-6 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-14 w-full rounded-full border border-transparent bg-surface pl-14 pr-5 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-16"
      />
    </div>
  )
}
