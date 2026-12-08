"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Check } from "lucide-react"
import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import { formatDateTime, formatUsd } from "@/lib/format"
import { spring } from "@/lib/motion"
import type { CreatedPayment } from "@/lib/payment-schema"

interface CreatePaymentSuccessProps {
  payment: CreatedPayment
  onCreateAnother: () => void
}

/**
 * Shown after the server accepted the payment. A single check pops in (transform and opacity, once);
 * nothing loops. The heading takes focus so a screen reader announces the result.
 */
export function CreatePaymentSuccess({ payment, onCreateAnother }: CreatePaymentSuccessProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const expiry = formatDateTime(payment.expiresAt)

  return (
    <section aria-labelledby="created-heading" className="mx-auto w-full max-w-[560px] text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={spring}
        className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft text-success"
      >
        <Check className="size-8" aria-hidden />
      </motion.div>

      <h2
        id="created-heading"
        ref={heading}
        tabIndex={-1}
        className="mt-6 font-display text-2xl font-medium text-foreground outline-none"
      >
        Payment link created
      </h2>
      <p className="mt-2 text-base text-muted-foreground">
        Your customer pays{" "}
        <span className="font-semibold text-foreground">{formatUsd(payment.totals.total)}</span> (
        {formatUsd(payment.totals.amount)} plus a {formatUsd(payment.totals.fee)} fee).
        {expiry && ` The link works until ${expiry}.`}
      </p>

      <div className="mt-8 flex items-center gap-2 rounded-full bg-surface py-1 pl-6 pr-1.5 text-left">
        <p className="min-w-0 flex-1 truncate text-sm text-foreground" title={payment.paymentUrl}>
          {payment.paymentUrl}
        </p>
        <CopyButton value={payment.paymentUrl} what="payment link" />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Reference {payment.reference}</p>

      {payment.qrCode && (
        <Image
          unoptimized
          src={payment.qrCode}
          alt={`QR code for payment ${payment.reference}`}
          width={192}
          height={192}
          className="mx-auto mt-8 size-48 rounded-2xl border border-hairline bg-white p-2"
        />
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button className="h-14 rounded-full px-8" onClick={onCreateAnother}>
          Create another
        </Button>
        <Button asChild variant="outline" className="h-14 rounded-full px-8">
          <Link href={`/dashboard/payments?q=${encodeURIComponent(payment.reference)}`}>Back to payments</Link>
        </Button>
      </div>
    </section>
  )
}
