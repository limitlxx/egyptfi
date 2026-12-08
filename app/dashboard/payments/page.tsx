import { Suspense } from "react"
import { PaymentsSkeleton } from "./_components/payments-skeleton"
import { PaymentsView } from "./_components/payments-view"

export default function PaymentsPage() {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentsView />
    </Suspense>
  )
}
