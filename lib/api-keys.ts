import { z } from "zod"

export type KeyEnvironment = "testnet" | "mainnet"

/** Rows in the order the Integration screen shows them. */
export const KEY_ENVIRONMENTS: readonly { environment: KeyEnvironment; label: string }[] = [
  { environment: "mainnet", label: "Live" },
  { environment: "testnet", label: "Test" },
]

const PREFIXED = /^(pk_(?:test|live)_)(.+)$/
const MASK = "•".repeat(12)
const VISIBLE_TAIL = 4

/** Last four characters, which is enough to tell two keys apart. */
export function keyTail(publicKey: string): string {
  return publicKey.slice(-VISIBLE_TAIL)
}

/**
 * "pk_live_••••••••••••7c21": the prefix and last four characters only, with a fixed number of dots so the
 * length of the key is not given away. The full key is never needed to draw this.
 */
export function maskKey(publicKey: string): string {
  const prefix = PREFIXED.exec(publicKey)?.[1] ?? ""
  return `${prefix}${MASK}${keyTail(publicKey)}`
}

const rotateResponseSchema = z.object({
  apiKeys: z.object({
    publicKey: z.string().min(1),
    secretKey: z.string().min(1),
  }),
})

export interface RotatedKey {
  publicKey: string
  /** Shown once, when the key is created. Never stored or logged. */
  secretKey: string
}

/** Reads the rotate route's body. Null when it has no new key pair, which the caller must not treat as success. */
export function parseRotateResponse(body: unknown): RotatedKey | null {
  const parsed = rotateResponseSchema.safeParse(body)
  return parsed.success ? parsed.data.apiKeys : null
}
