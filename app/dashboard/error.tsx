"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { AlertTriangle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div
      role="alert"
      className="flex min-h-[70vh] items-center justify-center px-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-md text-center"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" aria-hidden />
        </div>
        <h1 className="text-xl font-semibold">
          We couldn&apos;t load your dashboard
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your payments and balances are safe. Reload the dashboard, or return
          home and sign in again.
        </p>
        {error.digest && (
          <p className="mt-2 text-xs text-muted-foreground">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={reset} className="min-h-11">
            <RotateCcw className="mr-2 h-4 w-4" aria-hidden />
            Reload dashboard
          </Button>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
