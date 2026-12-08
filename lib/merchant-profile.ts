import { z } from "zod"

export const SETTLEMENT_CURRENCIES = ["USD", "NGN", "EUR", "GBP", "GHS", "KES"] as const

export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"]
export const LOGO_MAX_BYTES = 5 * 1024 * 1024

export const businessSchema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name").max(100, "Use 100 characters or fewer"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[\d\s()-]{7,20})?$/, "Enter a phone number, or leave it empty"),
  currency: z.string().length(3, "Choose a currency"),
})

export const webhookSchema = z.object({
  webhookUrl: z
    .string()
    .trim()
    .refine((value) => value === "" || isHttpsUrl(value), "Enter a full address starting with https://"),
})

export type BusinessValues = z.infer<typeof businessSchema>
export type WebhookValues = z.infer<typeof webhookSchema>

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

/** Why `file` can't be used as a logo, or null when it can. A courtesy check: the server is the authority. */
export function logoProblem(file: { type: string; size: number }): string | null {
  if (!LOGO_TYPES.includes(file.type)) return "Use a PNG, JPG or WebP image."
  if (file.size > LOGO_MAX_BYTES) return "Use an image smaller than 5 MB."
  return null
}
