import type { TypedData } from "starknet"

/** How long a challenge can be signed after it is issued. */
export const LOGIN_CHALLENGE_TTL_SECONDS = 300

/** Unused, unexpired challenges one wallet may hold at once. Stops a caller filling the table. */
export const MAX_OPEN_CHALLENGES = 5

const ADDRESS = /^0x[0-9a-fA-F]{1,64}$/
const FELT = /^(0x[0-9a-fA-F]{1,64}|\d{1,78})$/
const NONCE = /^0x[0-9a-fA-F]{32}$/
const MAX_SIGNATURE_PARTS = 8
/** 2^251, the exclusive upper bound of a felt and of a Starknet address. */
const FELT_LIMIT = BigInt(`0x8${"0".repeat(62)}`)
const ZERO = BigInt(0)

/**
 * Canonical form of a Starknet address: lowercase hex, no leading zeros ("0x065..." and "0x65..." are the
 * same account). Returns null for anything that is not a valid non-zero address.
 */
export function normalizeWalletAddress(input: string): string | null {
  const value = input.trim()
  if (!ADDRESS.test(value)) return null
  const number = BigInt(value)
  if (number === ZERO || number >= FELT_LIMIT) return null
  return `0x${number.toString(16)}`
}

export function isLoginNonce(value: unknown): value is string {
  return typeof value === "string" && NONCE.test(value)
}

/**
 * The exact message the wallet signs. The server builds it from its own stored challenge when it verifies,
 * so a client cannot choose the wallet, nonce or expiry it is judged on.
 */
export function buildLoginTypedData(args: {
  wallet: string
  nonce: string
  /** Unix seconds. */
  expires: number
  chainId: string
}): TypedData {
  return {
    types: {
      StarkNetDomain: [
        { name: "name", type: "felt" },
        { name: "version", type: "felt" },
        { name: "chainId", type: "felt" },
      ],
      Login: [
        { name: "wallet", type: "felt" },
        { name: "nonce", type: "felt" },
        { name: "expires", type: "felt" },
      ],
    },
    primaryType: "Login",
    domain: { name: "EgyptFi", version: "1", chainId: args.chainId },
    message: { wallet: args.wallet, nonce: args.nonce, expires: String(args.expires) },
  }
}

/** A signature as the wallet returned it: a short list of felts. Null when it is not that shape. */
export function parseSignature(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.length < 2 || input.length > MAX_SIGNATURE_PARTS) return null
  const parts: string[] = []
  for (const part of input) {
    if (typeof part !== "string" || !FELT.test(part) || BigInt(part) >= FELT_LIMIT * BigInt(2)) return null
    parts.push(part)
  }
  return parts
}

/** Turns what `account.signMessage` returns (an array of felts or `{ r, s }`) into the strings the API takes. */
export function signatureToStrings(signature: unknown): string[] | null {
  if (Array.isArray(signature)) return signature.map((part) => toFeltString(part))
  if (signature && typeof signature === "object" && "r" in signature && "s" in signature) {
    const { r, s } = signature as { r: unknown; s: unknown }
    return [toFeltString(r), toFeltString(s)]
  }
  return null
}

function toFeltString(value: unknown): string {
  if (typeof value === "bigint") return `0x${value.toString(16)}`
  return String(value)
}
