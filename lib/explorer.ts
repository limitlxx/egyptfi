export type ExplorerEnvironment = "testnet" | "mainnet"

const HASH = /^0x[0-9a-fA-F]{1,64}$/

const EXPLORER_TX_BASE: Record<ExplorerEnvironment, string> = {
  testnet: "https://sepolia.voyager.online/tx/",
  mainnet: "https://voyager.online/tx/",
}

/** Block-explorer link for a Starknet transaction, or null when `hash` is missing or not a hex hash. */
export function explorerTxUrl(hash: string | null | undefined, environment: ExplorerEnvironment): string | null {
  const value = hash?.trim()
  if (!value || !HASH.test(value)) return null
  return `${EXPLORER_TX_BASE[environment]}${value}`
}
