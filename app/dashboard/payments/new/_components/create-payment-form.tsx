"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { NotchedField, describedBy, notchedControlClass } from "@/components/notched-field"
import { useSession } from "@/components/session/session-provider"
import { formatUsd, truncateMiddle } from "@/lib/format"
import {
  EMPTY_PAYMENT_VALUES,
  SHORT_STRING_MAX,
  createPaymentSchema,
  getPaymentTotals,
  PAYMENT_FEE_RATE,
  type CreatedPayment,
  type CreatePaymentValues,
} from "@/lib/payment-schema"
import { useCreatePayment } from "../../../_hooks/use-create-payment"

interface CreatePaymentFormProps {
  onCreated: (payment: CreatedPayment) => void
}

/**
 * The create form from Figma: amount, description, reference. Validates on blur and keeps what was typed
 * after an error. The server saves the invoice and submits the on-chain payment, so there is no wallet
 * prompt here; the button is disabled while the request runs.
 */
export function CreatePaymentForm({ onCreated }: CreatePaymentFormProps) {
  const { merchant } = useSession()
  const { create, isPending, error, clearError } = useCreatePayment()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreatePaymentValues>({
    resolver: zodResolver(createPaymentSchema),
    defaultValues: EMPTY_PAYMENT_VALUES,
    mode: "onBlur",
  })

  const amountText = watch("amount")
  const totals = useMemo(() => {
    const parsed = createPaymentSchema.shape.amount.safeParse(amountText)
    return parsed.success ? getPaymentTotals(Number(parsed.data)) : null
  }, [amountText])

  async function submit(values: CreatePaymentValues) {
    const created = await create(values)
    if (created) onCreated(created)
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="mx-auto w-full max-w-[908px] space-y-10">
      <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
        <NotchedField
          id="amount"
          label="Amount"
          error={errors.amount?.message}
          hint={
            totals ? (
              <>
                Customer pays <strong className="font-semibold text-foreground">{formatUsd(totals.total)}</strong>, your
                amount plus a {PAYMENT_FEE_RATE * 100}% fee ({formatUsd(totals.fee)}).
              </>
            ) : (
              "Customer pays the USDC equivalent at checkout."
            )
          }
        >
          <span aria-hidden className="pointer-events-none absolute left-8 top-1/2 -translate-y-1/2 text-muted-foreground">
            $
          </span>
          <input
            id="amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            aria-invalid={errors.amount ? true : undefined}
            aria-describedby={describedBy("amount", { hint: true, error: !!errors.amount })}
            className={`${notchedControlClass} pl-14`}
            {...register("amount", { onChange: clearError })}
          />
        </NotchedField>

        <NotchedField
          id="description"
          label="Description (optional)"
          error={errors.description?.message}
          hint={`Up to ${SHORT_STRING_MAX} characters. Your customer sees it at checkout.`}
        >
          <input
            id="description"
            type="text"
            autoComplete="off"
            placeholder="e.g. Homepage redesign"
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={describedBy("description", { hint: true, error: !!errors.description })}
            className={notchedControlClass}
            {...register("description", { onChange: clearError })}
          />
        </NotchedField>

        <NotchedField
          id="reference"
          label="Your reference (optional)"
          error={errors.reference?.message}
          hint="Leave blank and we will make one for you."
        >
          <input
            id="reference"
            type="text"
            autoComplete="off"
            placeholder="e.g. INV-0114"
            aria-invalid={errors.reference ? true : undefined}
            aria-describedby={describedBy("reference", { hint: true, error: !!errors.reference })}
            className={notchedControlClass}
            {...register("reference", { onChange: clearError })}
          />
        </NotchedField>

        <div className="flex flex-col justify-center gap-1.5 px-2 text-sm text-muted-foreground md:px-8">
          <p>
            <span className="font-medium text-foreground">Link expires after 24 hours.</span> Customers who open it later
            will need a new link.
          </p>
          {merchant?.walletAddress && (
            <p>
              Settles to your wallet{" "}
              <span className="font-medium text-foreground">{truncateMiddle(merchant.walletAddress)}</span>.
            </p>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-destructive-soft px-6 py-4 text-sm text-destructive-text">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-between md:gap-12">
        <Button asChild variant="outline" className="h-14 rounded-full md:h-16 md:w-[296px]">
          <Link href="/dashboard/payments">Cancel</Link>
        </Button>
        <Button type="submit" disabled={isPending} aria-busy={isPending} className="h-14 rounded-full md:h-16 md:flex-1">
          {isPending ? "Creating payment…" : totals ? `Create Payment · ${formatUsd(totals.total)}` : "Create Payment"}
        </Button>
      </div>
    </form>
  )
}
