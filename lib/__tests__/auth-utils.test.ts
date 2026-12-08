import { AuthManager } from "../auth-utils"

function stubBrowserStorage() {
  const store = new Map<string, string>()
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
  }
  Object.defineProperty(globalThis, "window", { value: {}, configurable: true })
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true })
  return storage
}

function seedSession() {
  AuthManager.setMerchantInfo({ id: "1", businessEmail: "a@b.co", walletAddress: "0xabc" })
  AuthManager.setApiKeys("testnet", { publicKey: "pk_test_1" })
}

describe("AuthManager.isAuthenticated", () => {
  const fetchMock = jest.fn()

  beforeEach(() => {
    stubBrowserStorage()
    fetchMock.mockReset()
    global.fetch = fetchMock as unknown as typeof fetch
  })

  it("is false without a stored session and does not call the server", async () => {
    expect(await AuthManager.isAuthenticated()).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("is true when the server accepts the key", async () => {
    seedSession()
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }))
    expect(await AuthManager.isAuthenticated()).toBe(true)
  })

  it("is false when the server rejects the key", async () => {
    seedSession()
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: false }), { status: 401 }))
    expect(await AuthManager.isAuthenticated()).toBe(false)
  })

  it("rejects, rather than reporting an expired session, on a network failure", async () => {
    seedSession()
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"))
    await expect(AuthManager.isAuthenticated()).rejects.toThrow()
  })

  it("rejects on a server error", async () => {
    seedSession()
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }))
    await expect(AuthManager.isAuthenticated()).rejects.toThrow()
  })
})

describe("AuthManager.clearAuth", () => {
  it("removes the session and any Clerk token left in storage by older versions", () => {
    const storage = stubBrowserStorage()
    seedSession()
    storage.setItem("clerkToken", "jwt")
    storage.setItem("clerkUserId", "user_1")

    AuthManager.clearAuth()

    for (const key of ["merchant", "testnet_keys", "mainnet_keys", "current_environment", "clerkToken", "clerkUserId"]) {
      expect(storage.getItem(key)).toBeNull()
    }
  })
})
