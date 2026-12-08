"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { NotchedField, describedBy, notchedControlClass } from "@/components/notched-field"
import type { MerchantSession } from "@/components/session/session-provider"
import { webhookSchema, type WebhookValues } from "@/lib/merchant-profile"
import { useProfileSave } from "../_hooks/use-profile-save"
import { useUnsavedWarning } from "../_hooks/use-unsaved-warning"
import { SaveRow, SettingsSection } from "./settings-section"

export function WebhookForm({ merchant }: { merchant: MerchantSession }) {
  const { save, isSaving, error } = useProfileSave()
  const { register, handleSubmit, reset, formState } = useForm<WebhookValues>({
    resolver: zodResolver(webhookSchema),
    mode: "onBlur",
    defaultValues: { webhookUrl: merchant.webhookUrl ?? "" },
  })
  const { errors, isDirty } = formState
  useUnsavedWarning(isDirty)

  const submit = handleSubmit(async (values) => {
    if (!(await save({ webhook: values.webhookUrl }, { webhookUrl: values.webhookUrl }))) return
    reset(values)
    toast.success(values.webhookUrl ? "Webhook saved" : "Webhook removed")
  })

  return (
    <SettingsSection id="webhook" title="Webhook" description="Where we send payment events. Leave it empty to send none." error={error}>
      <form onSubmit={submit} noValidate className="space-y-8">
        <NotchedField id="webhookUrl" label="Webhook URL" error={errors.webhookUrl?.message}>
          <input
            id="webhookUrl"
            type="url"
            inputMode="url"
            placeholder="https://"
            className={notchedControlClass}
            aria-invalid={!!errors.webhookUrl}
            aria-describedby={describedBy("webhookUrl", { error: !!errors.webhookUrl })}
            {...register("webhookUrl")}
          />
        </NotchedField>
        <SaveRow isDirty={isDirty} isSaving={isSaving} label="Save webhook" />
      </form>
    </SettingsSection>
  )
}
