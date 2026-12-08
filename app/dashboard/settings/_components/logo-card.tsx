"use client"

import Image from "next/image"
import { useRef, type ChangeEvent } from "react"
import { ImageIcon } from "lucide-react"
import { toast } from "sonner"
import type { MerchantSession } from "@/components/session/session-provider"
import { Button } from "@/components/ui/button"
import { LOGO_TYPES, logoProblem } from "@/lib/merchant-profile"
import { useProfileSave } from "../_hooks/use-profile-save"
import { SettingsSection } from "./settings-section"

export function LogoCard({ merchant }: { merchant: MerchantSession }) {
  const { save, uploadLogo, isSaving, error, setError } = useProfileSave()
  const input = useRef<HTMLInputElement>(null)
  const logo = merchant.businessLogo

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    const problem = logoProblem(file)
    if (problem) {
      setError(problem)
      return
    }
    if (await uploadLogo(file)) toast.success("Logo updated")
  }

  async function remove() {
    if (await save({ business_logo: null }, { businessLogo: undefined })) toast.success("Logo removed")
  }

  return (
    <SettingsSection id="branding" title="Logo" description="PNG, JPG or WebP, smaller than 5 MB." error={error}>
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-muted">
          {logo ? (
            <Image src={logo} alt={`${merchant.businessName ?? "Business"} logo`} fill unoptimized className="object-contain" />
          ) : (
            <ImageIcon className="size-8 text-muted-foreground" aria-hidden />
          )}
        </div>
        <input ref={input} type="file" accept={LOGO_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden onChange={choose} />
        <div className="flex flex-wrap gap-3">
          <Button type="button" className="min-h-11 rounded-full px-6" disabled={isSaving} onClick={() => input.current?.click()}>
            {isSaving ? "Saving…" : logo ? "Replace logo" : "Upload logo"}
          </Button>
          {logo && (
            <Button type="button" variant="outline" className="min-h-11 rounded-full px-6" disabled={isSaving} onClick={() => void remove()}>
              Remove
            </Button>
          )}
        </div>
      </div>
    </SettingsSection>
  )
}
