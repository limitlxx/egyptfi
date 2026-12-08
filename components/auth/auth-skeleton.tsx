"use client"

import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading state while Clerk initialises. Mirrors the email step so nothing shifts when it arrives. */
export function AuthSkeleton() {
  return (
    <div aria-busy aria-label="Loading" className="flex w-full flex-col gap-8">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-8 w-3/4 rounded-full" />
        <Skeleton className="h-4 w-full rounded-full" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="mt-2.5 h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-5 w-full rounded-full" />
        <div className="flex gap-4">
          <Skeleton className="h-12 flex-1 rounded-full" />
          <Skeleton className="h-12 flex-1 rounded-full" />
        </div>
      </div>
      <Skeleton className="mx-auto my-3 h-5 w-1/2 rounded-full" />
    </div>
  )
}

/** Error state when sign-in could not start (for example the Clerk script was blocked). */
export function AuthLoadError() {
  return (
    <div role="alert" className="mx-auto flex max-w-[414px] flex-col items-center gap-4 text-center">
      <AlertCircle aria-hidden className="size-10 text-destructive" />
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-xl font-semibold text-hero-title md:text-2xl">
          We couldn’t load sign in
        </h1>
        <p className="font-sans text-sm text-muted-foreground">
          Check your connection, turn off any ad blocker for this site, and try again.
        </p>
      </div>
      <Button className="h-12 rounded-full px-8 font-inter" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </div>
  )
}
