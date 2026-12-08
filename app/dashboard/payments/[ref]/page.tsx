import { PaymentDetails } from "./_components/payment-details"

function decodeReference(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export default async function PaymentDetailsPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params
  return <PaymentDetails reference={decodeReference(ref)} />
}
