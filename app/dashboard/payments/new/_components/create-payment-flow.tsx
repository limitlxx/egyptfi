"use client"

import { useState } from "react"
import type { CreatedPayment } from "@/lib/payment-schema"
import { CreatePaymentForm } from "./create-payment-form"
import { CreatePaymentSuccess } from "./create-payment-success"

/** The form until a payment is created, then the success panel. "Create another" starts a fresh form. */
export function CreatePaymentFlow() {
  const [created, setCreated] = useState<CreatedPayment | null>(null)

  return created ? (
    <CreatePaymentSuccess payment={created} onCreateAnother={() => setCreated(null)} />
  ) : (
    <CreatePaymentForm onCreated={setCreated} />
  )
}
