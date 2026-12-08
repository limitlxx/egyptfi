"use client"

import { OtpField } from "@/components/auth/otp-field"

interface PinFieldProps {
  value: string
  onChange: (value: string) => void
  /** Fires once when all six digits are in. */
  onComplete?: (value: string) => void
  /** Names the field: "6-digit PIN", "Confirm your 6-digit PIN". */
  label?: string
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
}

/**
 * The six-digit PIN field used by sign-in, sign-up and the payment PIN dialog. Digits are masked, paste and
 * backspace work, and the browser is told not to save it. It is the email-code field with masking on, so the
 * two look and behave the same.
 */
export function PinField({ label = "6-digit PIN", autoFocus = false, ...props }: PinFieldProps) {
  return <OtpField {...props} masked label={label} autoComplete="off" autoFocus={autoFocus} />
}
