"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronDown } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { NotchedField, describedBy, notchedControlClass } from "@/components/notched-field"
import type { MerchantSession } from "@/components/session/session-provider"
import { SETTLEMENT_CURRENCIES, businessSchema, type BusinessValues } from "@/lib/merchant-profile"
import { useProfileSave } from "../_hooks/use-profile-save"
import { useUnsavedWarning } from "../_hooks/use-unsaved-warning"
import { SaveRow, SettingsSection } from "./settings-section"

export function BusinessForm({ merchant }: { merchant: MerchantSession }) {
  const { save, isSaving, error } = useProfileSave()
  const { register, handleSubmit, reset, formState } = useForm<BusinessValues>({
    resolver: zodResolver(businessSchema),
    mode: "onBlur",
    defaultValues: {
      businessName: merchant.businessName ?? "",
      phone: merchant.phone ?? "",
      currency: merchant.defaultCurrency ?? "USD",
    },
  })
  const { errors, isDirty } = formState
  useUnsavedWarning(isDirty)

  const currencies: readonly string[] = SETTLEMENT_CURRENCIES
  const current = merchant.defaultCurrency
  const options = current && !currencies.includes(current) ? [current, ...currencies] : currencies

  const submit = handleSubmit(async (values) => {
    const saved = await save(
      { business_name: values.businessName, phone: values.phone, local_currency: values.currency },
      { businessName: values.businessName, phone: values.phone, defaultCurrency: values.currency },
    )
    if (!saved) return
    reset(values)
    toast.success("Business details saved")
  })

  return (
    <SettingsSection id="business" title="Business" description="How your business appears to you and your customers." error={error}>
      <form onSubmit={submit} noValidate className="space-y-8">
        <NotchedField id="businessName" label="Business name" error={errors.businessName?.message}>
          <input
            id="businessName"
            autoComplete="organization"
            className={notchedControlClass}
            aria-invalid={!!errors.businessName}
            aria-describedby={describedBy("businessName", { error: !!errors.businessName })}
            {...register("businessName")}
          />
        </NotchedField>
        <div className="grid gap-8 md:grid-cols-2">
          <NotchedField id="phone" label="Phone (optional)" error={errors.phone?.message}>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              className={notchedControlClass}
              aria-invalid={!!errors.phone}
              aria-describedby={describedBy("phone", { error: !!errors.phone })}
              {...register("phone")}
            />
          </NotchedField>
          <NotchedField id="currency" label="Default currency" hint="New payment links are priced in USD for now.">
            <select
              id="currency"
              className={cn(notchedControlClass, "appearance-none pr-16")}
              aria-describedby="currency-hint"
              {...register("currency")}
            >
              {options.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-7 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </NotchedField>
        </div>
        <p className="break-words text-sm text-muted-foreground">
          Sign-in email: <span className="text-foreground">{merchant.businessEmail}</span>. It can&apos;t be changed here.
        </p>
        <SaveRow isDirty={isDirty} isSaving={isSaving} label="Save details" />
      </form>
    </SettingsSection>
  )
}
