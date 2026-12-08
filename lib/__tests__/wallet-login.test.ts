import { ec, typedData as starknetTypedData } from "starknet"
import {
  buildLoginTypedData,
  isLoginNonce,
  normalizeWalletAddress,
  parseSignature,
  signatureToStrings,
} from "../wallet-login"

describe("normalizeWalletAddress", () => {
  it("lowercases and strips leading zeros so padded and unpadded forms match", () => {
    expect(normalizeWalletAddress("0x0065982B15Bc87")).toBe("0x65982b15bc87")
    expect(normalizeWalletAddress("0x65982b15bc87")).toBe("0x65982b15bc87")
  })

  it("accepts a full 64-digit address", () => {
    expect(normalizeWalletAddress(`0x${"0".repeat(10)}${"a".repeat(54)}`)).toBe(`0x${"a".repeat(54)}`)
  })

  it.each(["", "0x", "0x0", "0x000", "abc", "0xZZ", `0x${"f".repeat(65)}`, `0x${"f".repeat(64)}`, " javascript:1 "])(
    "rejects %j",
    (input) => {
      expect(normalizeWalletAddress(input)).toBeNull()
    },
  )
})

describe("isLoginNonce", () => {
  it("accepts a 16-byte hex nonce only", () => {
    expect(isLoginNonce(`0x${"ab".repeat(16)}`)).toBe(true)
    expect(isLoginNonce(`0x${"ab".repeat(15)}`)).toBe(false)
    expect(isLoginNonce("hello")).toBe(false)
    expect(isLoginNonce(undefined)).toBe(false)
  })
})

describe("parseSignature", () => {
  it("accepts hex and decimal felts", () => {
    expect(parseSignature(["0x1a2b", "12345"])).toEqual(["0x1a2b", "12345"])
  })

  it.each([null, "0x1", {}, [], ["0x1"], [1, 2], ["0x1", "nope"], ["0x1", "-5"], Array(9).fill("0x1")])(
    "rejects %j",
    (input) => {
      expect(parseSignature(input)).toBeNull()
    },
  )
})

describe("signatureToStrings", () => {
  it("reads an array signature", () => {
    expect(signatureToStrings(["0x1", BigInt(255)])).toEqual(["0x1", "0xff"])
  })

  it("reads an { r, s } signature", () => {
    expect(signatureToStrings({ r: BigInt(16), s: BigInt(32) })).toEqual(["0x10", "0x20"])
  })

  it("returns null for anything else", () => {
    expect(signatureToStrings(null)).toBeNull()
    expect(signatureToStrings("sig")).toBeNull()
  })
})

describe("buildLoginTypedData", () => {
  const args = { wallet: "0x65982b15bc87", nonce: `0x${"ab".repeat(16)}`, expires: 1765000300, chainId: "SN_SEPOLIA" }

  it("binds the wallet, nonce, expiry and chain into the message", () => {
    const data = buildLoginTypedData(args)
    expect(data.primaryType).toBe("Login")
    expect(data.domain).toEqual({ name: "EgyptFi", version: "1", chainId: "SN_SEPOLIA" })
    expect(data.message).toEqual({ wallet: args.wallet, nonce: args.nonce, expires: "1765000300" })
  })

  it("is a valid Starknet typed message: it hashes, and a key can sign and verify it", () => {
    const data = buildLoginTypedData(args)
    const privateKey = ec.starkCurve.utils.randomPrivateKey()
    const publicKey = ec.starkCurve.getPublicKey(privateKey, false)
    const hash = starknetTypedData.getMessageHash(data, args.wallet)
    const signature = ec.starkCurve.sign(hash, privateKey)
    expect(ec.starkCurve.verify(signature, hash, publicKey)).toBe(true)
  })

  it("hashes differently when the nonce, expiry or chain changes", () => {
    const hashOf = (override: Partial<typeof args>) =>
      starknetTypedData.getMessageHash(buildLoginTypedData({ ...args, ...override }), args.wallet)
    const base = hashOf({})
    expect(hashOf({ nonce: `0x${"cd".repeat(16)}` })).not.toBe(base)
    expect(hashOf({ expires: args.expires + 1 })).not.toBe(base)
    expect(hashOf({ chainId: "SN_MAIN" })).not.toBe(base)
  })
})
