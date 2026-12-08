import { readJson } from "../api-client"

describe("readJson", () => {
  it("parses a JSON body", async () => {
    const response = new Response(JSON.stringify({ success: true }), { status: 200 })
    expect(await readJson<{ success: boolean }>(response)).toEqual({ success: true })
  })

  it("returns null for an empty body (a route that crashed)", async () => {
    expect(await readJson(new Response(null, { status: 500 }))).toBeNull()
  })

  it("returns null for an HTML error page", async () => {
    expect(await readJson(new Response("<html>Bad gateway</html>", { status: 502 }))).toBeNull()
  })
})

describe("apiRequest", () => {
  const request = jest.fn()

  beforeEach(() => {
    jest.resetModules()
    request.mockReset()
    jest.doMock("../auth-utils", () => ({ AuthManager: { makeAuthenticatedRequest: request } }))
  })

  afterEach(() => {
    jest.dontMock("../auth-utils")
  })

  async function load() {
    return (await import("../api-client")).apiRequest
  }

  it("returns the parsed body on success", async () => {
    request.mockResolvedValue(new Response(JSON.stringify({ items: [1] }), { status: 200 }))
    const apiRequest = await load()
    expect(await apiRequest<{ items: number[] }>("/api/x")).toEqual({ data: { items: [1] } })
  })

  it("uses the server's error text for a failed response", async () => {
    request.mockResolvedValue(new Response(JSON.stringify({ error: "Invoice not found" }), { status: 404 }))
    const apiRequest = await load()
    expect(await apiRequest("/api/x")).toEqual({ error: "Invoice not found", status: 404 })
  })

  it("falls back to the generic message for an empty 500", async () => {
    request.mockResolvedValue(new Response(null, { status: 500 }))
    const apiRequest = await load()
    const result = await apiRequest("/api/x", {}, "Could not load payments")
    expect(result).toEqual({ error: "Could not load payments", status: 500 })
  })

  it("never shows the server's text for a 5xx (it can carry internals)", async () => {
    request.mockResolvedValue(new Response(JSON.stringify({ error: "Error: connect ECONNREFUSED 127.0.0.1" }), { status: 500 }))
    const apiRequest = await load()
    const result = await apiRequest("/api/x", {}, "Could not load payments")
    expect(result.error).toBe("Could not load payments")
  })

  it("does not throw when there is no session or the network is down", async () => {
    request.mockRejectedValue(new Error("No public key or wallet address found"))
    const apiRequest = await load()
    const result = await apiRequest("/api/x")
    expect(result.error).toBeTruthy()
    expect(result.data).toBeUndefined()
  })

  it("treats a 200 with an unreadable body as an error", async () => {
    request.mockResolvedValue(new Response("<html></html>", { status: 200 }))
    const apiRequest = await load()
    expect((await apiRequest("/api/x")).error).toBeTruthy()
  })
})
