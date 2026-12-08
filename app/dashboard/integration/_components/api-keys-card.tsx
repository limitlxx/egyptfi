"use client"

import Link from "next/link"
import { useState } from "react"
import { KeyRound, TriangleAlert } from "lucide-react"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { KEY_ENVIRONMENTS, type KeyEnvironment, type RotatedKey } from "@/lib/api-keys"
import { useApiKeys } from "../_hooks/use-api-keys"
import { KeyRow } from "./key-row"
import { NewSecretDialog } from "./new-secret-dialog"

interface Issued extends RotatedKey {
  environment: KeyEnvironment
}

const labelOf = (environment: KeyEnvironment) => KEY_ENVIRONMENTS.find((e) => e.environment === environment)?.label ?? ""

/** The API keys card from Figma: one row per environment with Reveal and Rotate, and a confirm before any rotation. */
export function ApiKeysCard() {
  const { keys, rotating, error, rotate, clearError } = useApiKeys()
  const [confirming, setConfirming] = useState<KeyEnvironment | null>(null)
  const [issued, setIssued] = useState<Issued | null>(null)

  async function confirmRotate() {
    if (!confirming) return
    const environment = confirming
    const rotated = await rotate(environment)
    setConfirming(null)
    if (rotated) setIssued({ ...rotated, environment })
  }

  const rows = keys ? KEY_ENVIRONMENTS.filter((e) => keys[e.environment]) : []

  return (
    <section aria-labelledby="keys-heading" className="rounded-3xl bg-surface p-6 md:p-8">
      <h2 id="keys-heading" className="font-display text-xl font-medium text-foreground">
        API keys
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Test and live keys are kept separate.</p>

      <div className="mt-6 border-t border-hairline">
        {keys === null ? (
          <div className="space-y-4 pt-6" role="status" aria-busy="true">
            <span className="sr-only">Loading your keys</span>
            <Skeleton className="h-14 w-full rounded-full" />
            <Skeleton className="h-14 w-full rounded-full" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="No keys on this device"
            description="Sign in again to load your API keys."
            action={
              <Button asChild className="min-h-11 rounded-full px-6">
                <Link href="/login">Sign in</Link>
              </Button>
            }
          />
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-2xl bg-destructive-soft px-5 py-4 text-sm text-destructive-text"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p className="flex-1">{error}</p>
                <button type="button" className="min-h-11 underline underline-offset-4" onClick={clearError}>
                  Dismiss
                </button>
              </div>
            )}
            {rows.map(({ environment, label }) => (
              <KeyRow
                key={environment}
                label={label}
                publicKey={keys[environment] as string}
                isRotating={rotating === environment}
                disabled={rotating !== null}
                onRotate={() => {
                  clearError()
                  setConfirming(environment)
                }}
              />
            ))}
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={`Rotate your ${confirming ? labelOf(confirming).toLowerCase() : ""} key?`}
        description={
          <ul className="list-disc space-y-1.5 pl-5">
            <li>The current key stops working straight away.</li>
            <li>Update every site or server that uses it, or its payments will fail.</li>
            <li>The new secret key is shown once. Copy it before you close the next screen.</li>
          </ul>
        }
        confirmLabel={`Rotate ${confirming ? labelOf(confirming).toLowerCase() : ""} key`}
        destructive
        isPending={rotating !== null}
        onConfirm={confirmRotate}
      />

      <NewSecretDialog label={issued ? labelOf(issued.environment) : ""} issued={issued} onClose={() => setIssued(null)} />
    </section>
  )
}
