import { z } from "zod"

/** Starknet short strings hold at most 31 ASCII characters; the initiate route encodes both fields that way. */
export const SHORT_STRING_MAX = 31

/** The route adds this share on top of the entered amount before storing the invoice. */
export const PAYMENT_FEE_RATE = 0.005

export const MAX_AMOUNT = 1_000_000

const PRINTABLE_ASCII = /^[\x20-\x7E]*$/
const REFERENCE = /^[A-Za-z0-9_-]{5,31}$/
const AMOUNT = /^\d{1,7}(\.\d{1,2})?$/

export const createPaymentSchema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, "Enter an amount")
    .regex(AMOUNT, "Use a number with up to 2 decimals, for example 120.50")
    .refine((value) => Number(value) > 0, "Amount must be more than 0")
    .refine((value) => Number(value) <= MAX_AMOUNT, "Amount can be at most $1,000,000"),
  description: z
    .string()
    .trim()
    .max(SHORT_STRING_MAX, `Keep it to ${SHORT_STRING_MAX} characters or fewer`)
    .refine((value) => PRINTABLE_ASCII.test(value), "Use letters, numbers and basic punctuation only"),
  reference: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || REFERENCE.test(value),
      "Use 5 to 31 letters, numbers, dashes or underscores, or leave it blank",
    ),
})

export type CreatePaymentValues = z.infer<typeof createPaymentSchema>

export const EMPTY_PAYMENT_VALUES: CreatePaymentValues = { amount: "", description: "", reference: "" }

export interface PaymentTotals {
  amount: number
  fee: number
  total: number
}

/** Amount, fee and what the customer pays, rounded to whole cents so the screen never shows part of a cent. */
export function getPaymentTotals(amount: number): PaymentTotals {
  const cents = Math.round(amount * 100)
  const feeCents = Math.round(cents * PAYMENT_FEE_RATE)
  return { amount: cents / 100, fee: feeCents / 100, total: (cents + feeCents) / 100 }
}

/** A reference of the same shape the server generates. 31 characters, so it fits a short string. */
export function generatePaymentRef(now: number = Date.now(), random: number = Math.random()): string {
  return `egyptfi-${now}-${random.toString(36).slice(2, 11).padEnd(9, "0")}`
}

export interface InitiateRequestBody {
  payment_ref: string
  local_amount: number
  local_currency: "USD"
  description: string
  chain: "starknet"
  email: string
}

export function toInitiateRequest(values: CreatePaymentValues, email: string, generatedRef: string): InitiateRequestBody {
  return {
    payment_ref: values.reference.trim() || generatedRef,
    local_amount: Number(values.amount),
    local_currency: "USD",
    description: values.description.trim(),
    chain: "starknet",
    email,
  }
}

const PNG_DATA_URL = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/

const initiateResponseSchema = z.object({
  reference: z.string().min(1),
  authorization_url: z.string().nullish(),
  qr_code: z.string().nullish(),
  expires_at: z.string().nullish(),
  tx_hash: z.string().nullish(),
})

export interface CreatedPayment {
  reference: string
  paymentUrl: string
  /** A PNG data URL, or null when the server did not return a usable one. */
  qrCode: string | null
  expiresAt: string | null
  totals: PaymentTotals
}

function isHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false
  try {
    const { protocol } = new URL(value)
    return protocol === "https:" || protocol === "http:"
  } catch {
    return false
  }
}

/**
 * Reads the initiate route's 201 body. The link falls back to the hosted invoice URL on `origin`
 * when the server's own is missing or malformed, and the QR code is used only if it is a PNG data URL.
 */
export function parseCreateResponse(body: unknown, origin: string, amount: number): CreatedPayment | null {
  const parsed = initiateResponseSchema.safeParse(body)
  if (!parsed.success) return null
  const { reference, authorization_url, qr_code, expires_at } = parsed.data
  return {
    reference,
    paymentUrl: isHttpUrl(authorization_url) ? authorization_url : `${origin}/invoice/${encodeURIComponent(reference)}`,
    qrCode: qr_code && PNG_DATA_URL.test(qr_code) ? qr_code : null,
    expiresAt: expires_at ?? null,
    totals: getPaymentTotals(amount),
  }
}
