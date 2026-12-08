import { useCallback, useEffect, useState } from "react"

/** Whole-second countdown that stops at 0. `restart` starts it again from `initial`. */
export function useCountdown(initial: number) {
  const [seconds, setSeconds] = useState(initial)

  useEffect(() => {
    if (seconds <= 0) return
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds])

  const restart = useCallback(() => setSeconds(initial), [initial])

  return { seconds, restart }
}
