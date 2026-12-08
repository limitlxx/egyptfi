import { LOGIN_UNAVAILABLE_MESSAGE } from "../api-client"
import { requestEmailLogin } from "../email-login"

const merchant = {
  id: "m1",
  business_name: "Test Shop",
  business_email: "shop@example.com",
  wallet_address: "0x1",
  apikeys: { testnet: { public_key: "pk_test_a" }, mainnet: { public_key: "pk_live_b" } },
}

const reply = (status: number, body: unknown) =>
  jest.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }))

afterEach(() => jest.restoreAllMocks())

describe("requestEmailLogin", () => {
  it("returns the merchant and sends only the email", async () => {
    const fetchSpy = reply(200, { success: true, merchant })

    await expect(requestEmailLogin("shop@example.com")).resolves.toEqual({ ok: true, merchant })
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/merchants/login",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ email: "shop@example.com" }) }),
    )
  })

  it("passes on why the server refused", async () => {
    reply(404, { success: false, error: "No merchant found with this email address" })

    await expect(requestEmailLogin("new@example.com")).resolves.toEqual({
      ok: false,
      error: "No merchant found with this email address",
    })
  })

  it("hides server error text", async () => {
    reply(500, { success: false, error: "internal detail" })

    await expect(requestEmailLogin("shop@example.com")).resolves.toEqual({ ok: false, error: LOGIN_UNAVAILABLE_MESSAGE })
  })

  it("refuses a merchant without both API keys", async () => {
    reply(200, { success: true, merchant: { ...merchant, apikeys: { testnet: merchant.apikeys.testnet } } })

    await expect(requestEmailLogin("shop@example.com")).resolves.toEqual({ ok: false, error: LOGIN_UNAVAILABLE_MESSAGE })
  })

  it("does not throw when the network is down", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new TypeError("offline"))

    await expect(requestEmailLogin("shop@example.com")).resolves.toEqual({ ok: false, error: LOGIN_UNAVAILABLE_MESSAGE })
  })
})
