"use client"

import { useContext } from "react"
import { OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp"
import { motion } from "framer-motion"
import { InputOTP, InputOTPGroup } from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"
import { transition } from "@/lib/motion"

const LENGTH = 6

/** A code pasted as "123 456" or "123-456" should still fill the boxes. */
const digitsOnly = (pasted: string) => pasted.replace(/\D/g, "")

function OtpSlot({ index, invalid, masked }: { index: number; invalid: boolean; masked: boolean }) {
  const slot = useContext(OTPInputContext).slots[index]
  const active = !!slot?.isActive

  return (
    <div
      data-active={active}
      className={cn(
        "relative flex h-12 min-w-0 flex-1 items-center justify-center rounded-xl border-[0.6px] border-primary font-display text-lg text-foreground",
        "transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
        active && "border-2 border-primary",
        invalid && "border-destructive data-[active=true]:border-destructive",
      )}
    >
      {slot?.char && (
        <motion.span
          key={slot.char}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={transition.fast}
        >
          {masked ? "•" : slot.char}
        </motion.span>
      )}
      {slot?.hasFakeCaret && (
        <span aria-hidden className="absolute h-5 w-px bg-foreground motion-safe:animate-pulse" />
      )}
    </div>
  )
}

interface OtpFieldProps {
  value: string
  onChange: (value: string) => void
  /** Fires once when all six digits are in. */
  onComplete?: (value: string) => void
  disabled?: boolean
  invalid?: boolean
  /** Shows a dot for each digit instead of the digit. Use for secrets such as a PIN. */
  masked?: boolean
  /** Names the field for screen readers. */
  label?: string
  /** `one-time-code` lets the browser offer an emailed code; use `off` for a PIN. */
  autoComplete?: string
  autoFocus?: boolean
}

/**
 * Six boxes for the email code (Figma "digit" frames). The first empty box is the focused one
 * (heavier border), filled boxes pop their digit in, and a wrong code turns the boxes red.
 * Built on the shadcn input-otp primitive, so paste, backspace and one-time-code autofill work.
 */
export function OtpField({
  value,
  onChange,
  onComplete,
  disabled,
  invalid = false,
  masked = false,
  label = "6-digit verification code",
  autoComplete = "one-time-code",
  autoFocus = true,
}: OtpFieldProps) {
  return (
    <motion.div
      className="w-full"
      animate={invalid ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
    >
      <InputOTP
        maxLength={LENGTH}
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        disabled={disabled}
        pattern={REGEXP_ONLY_DIGITS}
        pasteTransformer={digitsOnly}
        inputMode="numeric"
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        aria-label={label}
        aria-invalid={invalid || undefined}
        containerClassName="w-full"
      >
        <InputOTPGroup className="w-full gap-2 md:gap-3">
          {Array.from({ length: LENGTH }, (_, i) => (
            <OtpSlot key={i} index={i} invalid={invalid} masked={masked} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </motion.div>
  )
}
