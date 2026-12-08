"use client"

import { useEffect, useState } from "react"
import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import { keyTail, maskKey } from "@/lib/api-keys"

/** A revealed key hides itself again so it does not sit on screen. */
const REVEAL_MS = 30_000

interface KeyRowProps {
  /** "Live" or "Test". */
  label: string
  publicKey: string
  isRotating: boolean
  /** Rotation is blocked while any other key is being rotated. */
  disabled: boolean
  onRotate: () => void
}

/**
 * One environment's key. The full key is not in the page until Reveal is pressed (the masked text is built from
 * the prefix and last four characters), and it hides again after 30 seconds.
 */
export function KeyRow({ label, publicKey, isRotating, disabled, onRotate }: KeyRowProps) {
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!revealed) return
    const timer = setTimeout(() => setRevealed(false), REVEAL_MS)
    return () => clearTimeout(timer)
  }, [revealed])

  const lower = label.toLowerCase()

  return (
    <div className="flex flex-col gap-4 border-b border-hairline py-6 last:border-0 md:flex-row md:items-center md:gap-8">
      <p className="w-16 shrink-0 text-base text-muted-foreground">{label}</p>

      <div className="flex min-w-0 flex-1 items-center gap-1">
        {revealed ? (
          <>
            <code className="min-w-0 select-all break-all font-sans text-base text-foreground">{publicKey}</code>
            <CopyButton value={publicKey} what={`${lower} key`} />
          </>
        ) : (
          <>
            <span className="sr-only">
              {label} key ending in {keyTail(publicKey)}
            </span>
            <span aria-hidden className="truncate font-sans text-base text-foreground">
              {maskKey(publicKey)}
            </span>
          </>
        )}
      </div>

      <div className="flex shrink-0 gap-3">
        <Button
          type="button"
          variant="outline"
          className="min-h-11 rounded-full px-6"
          aria-pressed={revealed}
          onClick={() => setRevealed((value) => !value)}
        >
          {revealed ? "Hide" : "Reveal"}
          <span className="sr-only"> {lower} key</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 rounded-full px-6"
          disabled={disabled}
          aria-busy={isRotating}
          onClick={onRotate}
        >
          {isRotating ? "Rotating…" : "Rotate"}
          <span className="sr-only"> {lower} key</span>
        </Button>
      </div>
    </div>
  )
}
