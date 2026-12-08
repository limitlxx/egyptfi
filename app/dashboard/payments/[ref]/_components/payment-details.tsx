"use client"

import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import { ChevronLeft, ExternalLink, ReceiptText, TriangleAlert } from "lucide-react"
import { CopyButton } from "@/components/copy-button"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { AuthManager } from "@/lib/auth-utils"
import { explorerTxUrl, type ExplorerEnvironment } from "@/lib/explorer"
import { formatDateTime, formatMoney, truncateMiddle } from "@/lib/format"
import { assetNetwork } from "../../../_components/payment-display"
import { StatusPill } from "../../../_components/status-pill"
import { useInvoices } from "../../../_hooks/use-invoices"
import { PaymentTimeline } from "./payment-timeline"

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-hairline py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-base text-foreground">{children}</dd>
    </div>
  )
}

function BackLink() {
  return (
    <Link
      href="/dashboard/payments"
      className="inline-flex min-h-11 items-center gap-1 text-base text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronLeft className="size-5" aria-hidden />
      Payments
    </Link>
  )
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading payment</span>
      <Skeleton className="h-11 w-32" />
      <Skeleton className="h-40 w-full rounded-3xl" />
      <Skeleton className="h-64 w-full rounded-3xl" />
    </div>
  )
}

/** One payment, found by reference in the merchant's invoices. Shows only what the invoices API returns. */
export function PaymentDetails({ reference }: { reference: string }) {
  const invoices = useInvoices()
  const [origin, setOrigin] = useState("")
  const [environment, setEnvironment] = useState<ExplorerEnvironment>("testnet")

  useEffect(() => {
    setOrigin(window.location.origin)
    setEnvironment(AuthManager.getCurrentEnvironment())
  }, [])

  if (invoices.isLoading) return <DetailsSkeleton />

  if (invoices.error) {
    return (
      <EmptyState
        icon={TriangleAlert}
        className="py-24"
        title="We couldn't load this payment"
        description="Your payment is safe. Check your connection and try again."
        action={
          <Button className="min-h-11 rounded-full px-6" onClick={() => void invoices.refetch()}>
            Try again
          </Button>
        }
      />
    )
  }

  const invoice = invoices.data.find((item) => item.ref === reference)

  if (!invoice) {
    return (
      <EmptyState
        icon={ReceiptText}
        className="py-24"
        title="We can't find that payment"
        description="The link may be mistyped, or the payment belongs to another account."
        action={
          <Button asChild className="min-h-11 rounded-full px-6">
            <Link href="/dashboard/payments">Back to payments</Link>
          </Button>
        }
      />
    )
  }

  const paymentLink = origin ? `${origin}/invoice/${encodeURIComponent(invoice.ref)}` : null
  const txUrl = explorerTxUrl(invoice.txHash, environment)

  return (
    <div className="mx-auto w-full max-w-[760px] space-y-6">
      <BackLink />

      <section aria-labelledby="payment-heading" className="rounded-3xl bg-surface p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="payment-heading" className="truncate font-display text-xl font-medium text-foreground">
              {invoice.description || "Payment link"}
            </h2>
            <p className="mt-1 truncate text-sm text-muted-foreground">{invoice.ref}</p>
          </div>
          <StatusPill status={invoice.status} variant="text" className="text-base" />
        </div>
        <p className="mt-6 font-display text-4xl font-medium text-foreground">{formatMoney(invoice.amount, invoice.currency)}</p>
        <p className="mt-1 text-sm text-muted-foreground">Customer pays, including the fee</p>
      </section>

      <section aria-labelledby="progress-heading" className="rounded-3xl border border-hairline p-6 md:p-8">
        <h2 id="progress-heading" className="mb-5 font-display text-lg font-medium text-foreground">
          Progress
        </h2>
        <PaymentTimeline status={invoice.status} created={invoice.date} />
      </section>

      <section aria-labelledby="info-heading" className="rounded-3xl border border-hairline px-6 py-2 md:px-8">
        <h2 id="info-heading" className="sr-only">
          Payment information
        </h2>
        <dl>
          <DetailRow label="Created">{formatDateTime(invoice.date) || "Not available"}</DetailRow>
          <DetailRow label="Asset network">{assetNetwork(invoice)}</DetailRow>
          {paymentLink && (
            <DetailRow label="Payment link">
              <span className="flex items-center gap-1">
                <span className="min-w-0 truncate" title={paymentLink}>
                  {paymentLink}
                </span>
                <CopyButton value={paymentLink} what="payment link" />
              </span>
            </DetailRow>
          )}
          {invoice.txHash && (
            <DetailRow label="Transaction">
              {txUrl ? (
                <a
                  href={txUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {truncateMiddle(invoice.txHash, 8, 6)}
                  <ExternalLink className="size-4" aria-hidden />
                  <span className="sr-only">(opens the block explorer in a new tab)</span>
                </a>
              ) : (
                truncateMiddle(invoice.txHash, 8, 6)
              )}
            </DetailRow>
          )}
        </dl>
      </section>
    </div>
  )
}
