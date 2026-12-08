import { explorerTxUrl } from "../explorer"

describe("explorerTxUrl", () => {
  const hash = "0x04a1b2c3d4e5f60718293a4b5c6d7e8f"

  it("links testnet transactions to Sepolia", () => {
    expect(explorerTxUrl(hash, "testnet")).toBe(`https://sepolia.voyager.online/tx/${hash}`)
  })

  it("links mainnet transactions to the main explorer", () => {
    expect(explorerTxUrl(hash, "mainnet")).toBe(`https://voyager.online/tx/${hash}`)
  })

  it.each([null, undefined, "", "   ", "not-a-hash", "0xZZ", `0x${"a".repeat(65)}`, "javascript:alert(1)"])(
    "returns null for %j",
    (value) => {
      expect(explorerTxUrl(value, "testnet")).toBeNull()
    },
  )
})
