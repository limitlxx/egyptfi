import { RpcProvider, type TypedData } from "starknet"

interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>
}

/** Thrown when the server has no RPC URL, so a wallet cannot be verified at all. */
export class WalletLoginUnavailableError extends Error {
  constructor() {
    super("Wallet sign-in is not configured")
    this.name = "WalletLoginUnavailableError"
  }
}

/** The chain the login message is bound to, so a signature for testnet cannot be replayed on mainnet. */
export function getLoginChainId(): string {
  return process.env.STARKNET_CHAIN_ID || "SN_SEPOLIA"
}

/**
 * Atomically claims a challenge: unused, unexpired, issued to this wallet. It is marked used before the
 * signature is checked, so a challenge gets exactly one attempt and a wrong signature cannot be retried.
 * Returns the challenge's expiry (unix seconds), or null when it cannot be used.
 */
export async function claimChallenge(db: Queryable, nonce: string, wallet: string): Promise<number | null> {
  const result = await db.query(
    `UPDATE wallet_login_challenges
        SET used_at = NOW()
      WHERE nonce = $1 AND wallet_address = $2 AND used_at IS NULL AND expires_at > NOW()
      RETURNING EXTRACT(EPOCH FROM expires_at)::bigint AS expires_epoch`,
    [nonce, wallet],
  )
  const row = result.rows[0]
  return row ? Number(row.expires_epoch) : null
}

/**
 * Asks the account contract whether `signature` is valid for `typedData` (SNIP-6 `is_valid_signature`),
 * which works for any account type. Returns false when the signature is wrong, or the account cannot
 * answer (for example it is not deployed). Throws `WalletLoginUnavailableError` without an RPC URL.
 */
export async function verifyLoginSignature(typedData: TypedData, signature: string[], wallet: string): Promise<boolean> {
  const nodeUrl = process.env.STARKNET_RPC_URL
  if (!nodeUrl) throw new WalletLoginUnavailableError()
  try {
    return await new RpcProvider({ nodeUrl }).verifyMessageInStarknet(typedData, signature, wallet)
  } catch {
    return false
  }
}
