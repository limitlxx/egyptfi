"use client"

import { useCallback, useRef, useState } from "react"
import { apiRequest } from "@/lib/api-client"
import { updateStoredMerchant } from "@/lib/merchant-session"

type StoredChanges = Parameters<typeof updateStoredMerchant>[0]

const SAVE_FAILED = "We couldn't save that. Nothing was changed, so try again."

/** One save at a time. Each call resolves to true once the server has the change and this device reflects it. */
export function useProfileSave() {
  const [isSaving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busy = useRef(false)

  const run = useCallback(async (request: () => Promise<{ error?: string; changes?: StoredChanges }>) => {
    if (busy.current) return false
    busy.current = true
    setSaving(true)
    setError(null)
    const result = await request()
    busy.current = false
    setSaving(false)
    if (!result.changes) {
      setError(result.error ?? SAVE_FAILED)
      return false
    }
    updateStoredMerchant(result.changes)
    return true
  }, [])

  /** `update` uses the API's field names; `changes` is the same thing in the stored session's names. */
  const save = useCallback(
    (update: Record<string, string | null>, changes: StoredChanges) =>
      run(async () => {
        const result = await apiRequest<{ success?: boolean }>(
          "/api/merchants/profile",
          { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(update) },
          SAVE_FAILED,
        )
        return result.data?.success ? { changes } : { error: result.error }
      }),
    [run],
  )

  const uploadLogo = useCallback(
    (file: File) =>
      run(async () => {
        const body = new FormData()
        body.append("logo", file)
        const result = await apiRequest<{ logoUrl?: string }>(
          "/api/merchants/upload-logo",
          { method: "POST", body },
          SAVE_FAILED,
        )
        const businessLogo = result.data?.logoUrl
        return businessLogo ? { changes: { businessLogo } } : { error: result.error }
      }),
    [run],
  )

  return { save, uploadLogo, isSaving, error, setError }
}
