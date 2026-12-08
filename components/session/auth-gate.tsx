"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { AlertTriangle, LockKeyhole, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { isGatedPath } from "@/lib/auth-routes"
import { useSession } from "./session-provider"

function GateScreen({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action: ReactNode
}) {
  return (
    <main role="alert" className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-muted text-foreground">
          {icon}
        </div>
        <h1 className="font-display text-xl font-medium text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6 flex justify-center">{action}</div>
      </div>
    </main>
  )
}

/** Keeps signed-out visitors away from gated routes (/dashboard, /kyc). Public pages pass straight through. */
export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { status, startSignIn, recheck } = useSession()

  if (!isGatedPath(pathname) || status === "signed-in") return <>{children}</>

  if (status === "checking") {
    return (
      <main role="status" aria-busy="true" className="flex min-h-dvh items-center justify-center bg-background px-4">
        <span className="sr-only">Checking your session…</span>
        <div className="w-full max-w-sm space-y-3">
          <Skeleton className="mx-auto size-14 rounded-full" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="mx-auto h-4 w-64" />
        </div>
      </main>
    )
  }

  if (status === "error") {
    return (
      <GateScreen
        icon={<AlertTriangle className="size-6" aria-hidden />}
        title="We couldn't check your session"
        description="This is usually a network hiccup. Your payments and balances are safe."
        action={
          <Button className="min-h-11 rounded-full px-8" onClick={recheck}>
            <RotateCcw className="mr-2 size-4" aria-hidden />
            Try again
          </Button>
        }
      />
    )
  }

  return (
    <GateScreen
      icon={<LockKeyhole className="size-6" aria-hidden />}
      title={status === "expired" ? "Your session has expired" : "Sign in to continue"}
      description={
        status === "expired"
          ? "For your security we signed you out. Sign in again to pick up where you left off."
          : "This area is private. Sign in to see your payments and balances."
      }
      action={
        <Button className="min-h-11 rounded-full px-8" onClick={() => void startSignIn()}>
          Sign in
        </Button>
      }
    />
  )
}
