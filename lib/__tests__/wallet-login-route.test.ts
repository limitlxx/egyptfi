import { NextRequest } from "next/server"

const connect = jest.fn()
const authMock = jest.fn()
const getUser = jest.fn()
const verify = jest.fn()

jest.mock("@/lib/db", () => ({ __esModule: true, default: { connect: (...args: unknown[]) => connect(...args) } }))
jest.mock("@clerk/nextjs/server", () => ({
  auth: (...args: unknown[]) => authMock(...args),
  clerkClient: async () => ({ users: { getUser: (...args: unknown[]) => getUser(...args) } }),
}))
jest.mock("@/lib/wallet-login-server", () => ({
  ...jest.requireActual("@/lib/wallet-login-server"),
  verifyLoginSignature: (...args: unknown[]) => verify(...args),
}))

import { POST as loginPost } from "@/app/api/merchants/login/route"
import { POST as challengePost } from "@/app/api/merchants/login/challenge/route"
import { WalletLoginUnavailableError } from "@/lib/wallet-login-server"

const WALLET = "0x65982b15bc87abdaa2da7db5f2164792b6c2e497bd80f4b7ace9e799be4beb0"
const STORED_WALLET = `0x0${WALLET.slice(2)}` // padded and mixed case, as the dump stores it
const NONCE = `0x${"ab".repeat(16)}`
const SIGNATURE = ["0x1a2b", "0x3c4d"]
const EXPIRES = 1765000300

interface Challenge {
  wallet: string
  used: boolean
  expired: boolean
}

function fakeDb(options: { challenges?: Record<string, Challenge>; merchantClerkId?: string | null; openChallenges?: number } = {}) {
  const challenges = options.challenges ?? { [NONCE]: { wallet: WALLET, used: false, expired: false } }
  const inserted: unknown[][] = []
  const query = jest.fn(async (sql: string, params: unknown[] = []) => {
    if (sql.includes("UPDATE wallet_login_challenges")) {
      const challenge = challenges[params[0] as string]
      if (!challenge || challenge.wallet !== params[1] || challenge.used || challenge.expired) return { rows: [] }
      challenge.used = true
      return { rows: [{ expires_epoch: String(EXPIRES) }] }
    }
    if (sql.includes("COUNT(*)")) return { rows: [{ open: options.openChallenges ?? 0 }] }
    if (sql.includes("INSERT INTO wallet_login_challenges")) {
      inserted.push(params)
      return { rows: [] }
    }
    if (sql.includes("FROM merchants")) {
      const stripped = STORED_WALLET.toLowerCase().replace(/^0x0*/, "")
      return params[0] === stripped
        ? {
            rows: [
              {
                id: "m1",
                wallet_address: STORED_WALLET,
                business_name: "Shop",
                business_email: "shop@example.com",
                is_verified: true,
                clerk_user_id: options.merchantClerkId ?? null,
                created_at: "2025-01-01T00:00:00Z",
              },
            ],
          }
        : { rows: [] }
    }
    if (sql.includes("FROM api_keys")) return { rows: [{ public_key: "pk_test_abc" }, { public_key: "pk_live_abc" }] }
    return { rows: [] }
  })
  const release = jest.fn()
  connect.mockResolvedValue({ query, release })
  return { query, release, challenges, inserted }
}

const request = (body: unknown, path = "/api/merchants/login") =>
  new NextRequest(`http://localhost${path}`, { method: "POST", body: JSON.stringify(body) })

const walletLogin = (overrides: Record<string, unknown> = {}) =>
  loginPost(request({ walletAddress: WALLET, nonce: NONCE, signature: SIGNATURE, ...overrides }))

beforeEach(() => {
  connect.mockReset()
  verify.mockReset().mockResolvedValue(true)
  authMock.mockReset().mockResolvedValue({ userId: null })
  getUser.mockReset().mockResolvedValue({ emailAddresses: [] })
  jest.spyOn(console, "error").mockImplementation(() => undefined)
})

afterEach(() => jest.restoreAllMocks())

describe("wallet login", () => {
  it("logs in with a valid signature, verifying the message the server rebuilt", async () => {
    fakeDb()
    const response = await walletLogin()
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.merchant.apikeys.testnet.public_key).toBe("pk_test_abc")

    const [typedData, signature, wallet] = verify.mock.calls[0]
    expect(wallet).toBe(WALLET)
    expect(signature).toEqual(SIGNATURE)
    expect(typedData.message).toEqual({ wallet: WALLET, nonce: NONCE, expires: String(EXPIRES) })
    expect(typedData.domain.chainId).toBe("SN_SEPOLIA")
  })

  it("matches the merchant when the wallet sends an unpadded, differently cased address", async () => {
    fakeDb()
    const response = await walletLogin({ walletAddress: WALLET.toUpperCase().replace("0X", "0x") })
    expect(response.status).toBe(200)
  })

  it("rejects a wrong signature with 401 and uses the challenge up", async () => {
    const db = fakeDb()
    verify.mockResolvedValue(false)
    expect((await walletLogin()).status).toBe(401)
    expect(db.challenges[NONCE].used).toBe(true)

    verify.mockResolvedValue(true)
    expect((await walletLogin()).status).toBe(401)
    expect(verify).toHaveBeenCalledTimes(1)
  })

  it("rejects a replayed challenge after a successful login", async () => {
    fakeDb()
    expect((await walletLogin()).status).toBe(200)
    expect((await walletLogin()).status).toBe(401)
  })

  it("rejects an unknown, expired or foreign challenge without calling the verifier", async () => {
    fakeDb({
      challenges: {
        [NONCE]: { wallet: WALLET, used: false, expired: true },
        [`0x${"cd".repeat(16)}`]: { wallet: "0x1234", used: false, expired: false },
      },
    })
    expect((await walletLogin()).status).toBe(401)
    expect((await walletLogin({ nonce: `0x${"cd".repeat(16)}` })).status).toBe(401)
    expect((await walletLogin({ nonce: `0x${"ee".repeat(16)}` })).status).toBe(401)
    expect(verify).not.toHaveBeenCalled()
  })

  it("asks for a signature when none is sent, before touching the database", async () => {
    fakeDb()
    const response = await loginPost(request({ walletAddress: WALLET }))
    expect(response.status).toBe(400)
    expect(connect).not.toHaveBeenCalled()
  })

  it.each([
    ["a malformed nonce", { nonce: "not-a-nonce" }],
    ["a malformed signature", { signature: ["0x1"] }],
    ["a malformed address", { walletAddress: "0xZZ" }],
  ])("rejects %s with 400", async (_label, overrides) => {
    fakeDb()
    expect((await walletLogin(overrides)).status).toBe(400)
    expect(connect).not.toHaveBeenCalled()
  })

  it("answers 503 when the server cannot verify signatures at all", async () => {
    fakeDb()
    verify.mockRejectedValue(new WalletLoginUnavailableError())
    expect((await walletLogin()).status).toBe(503)
  })

  it("does not reveal whether a wallet is registered before the signature is proved", async () => {
    fakeDb({ challenges: { [NONCE]: { wallet: "0x9999", used: false, expired: false } } })
    verify.mockResolvedValue(false)
    const response = await walletLogin({ walletAddress: "0x9999" })
    expect(response.status).toBe(401)
  })

  it("returns 404 for a valid signature from a wallet with no merchant", async () => {
    fakeDb({ challenges: { [NONCE]: { wallet: "0x9999", used: false, expired: false } } })
    expect((await walletLogin({ walletAddress: "0x9999" })).status).toBe(404)
  })

  it("still refuses a Clerk session linked to a different merchant", async () => {
    fakeDb({ merchantClerkId: "user_1" })
    authMock.mockResolvedValue({ userId: "user_2" })
    expect((await walletLogin()).status).toBe(403)
  })
})

describe("wallet login challenge", () => {
  const challenge = (body: unknown) => challengePost(request(body, "/api/merchants/login/challenge"))

  it("issues a single-use message bound to the normalised wallet", async () => {
    const db = fakeDb()
    const response = await challenge({ walletAddress: STORED_WALLET.toUpperCase().replace("0X", "0x") })
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.nonce).toMatch(/^0x[0-9a-f]{32}$/)
    expect(body.typedData.message.wallet).toBe(WALLET)
    expect(body.typedData.message.nonce).toBe(body.nonce)
    expect(db.inserted).toHaveLength(1)
    expect(db.inserted[0][0]).toBe(body.nonce)
    expect(db.inserted[0][1]).toBe(WALLET)
  })

  it("rejects an invalid address", async () => {
    fakeDb()
    expect((await challenge({ walletAddress: "nope" })).status).toBe(400)
    expect((await challenge({})).status).toBe(400)
  })

  it("answers the same for a wallet with no merchant, so registration cannot be probed", async () => {
    fakeDb()
    expect((await challenge({ walletAddress: "0x7777" })).status).toBe(200)
  })

  it("refuses to hand out more than five open challenges per wallet", async () => {
    const db = fakeDb({ openChallenges: 5 })
    expect((await challenge({ walletAddress: WALLET })).status).toBe(429)
    expect(db.inserted).toHaveLength(0)
  })
})
