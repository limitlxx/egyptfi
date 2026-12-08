// lib/auth-utils.ts
interface MerchantInfo {
  id: string;
  businessName?: string;
  businessEmail: string;
  walletAddress: string;
  defaultCurrency?: string;
  businessLogo?: string;
  createdAt?: string;
  webhookUrl?: string;
  phone?: string;
}

interface ApiKeys {
  publicKey: string;
  secretKey?: string; // Optional, only returned once during generation
}

export class AuthManager {
  private static isBrowser(): boolean {
    return typeof window !== "undefined" && typeof localStorage !== "undefined";
  }

  static getMerchantInfo(): MerchantInfo | null {
    if (!this.isBrowser()) return null;
    const merchant = localStorage.getItem("merchant");
    return merchant ? JSON.parse(merchant) : null;
  }

  static setMerchantInfo(merchant: MerchantInfo): void {
    if (!this.isBrowser()) return;
    localStorage.setItem("merchant", JSON.stringify(merchant));
  }

  static getApiKeys(environment: "testnet" | "mainnet"): ApiKeys | null {
    if (!this.isBrowser()) return null;
    const keys = localStorage.getItem(`${environment}_keys`);
    return keys ? JSON.parse(keys) : null;
  }

  static setApiKeys(environment: "testnet" | "mainnet", keys: ApiKeys): void {
    if (!this.isBrowser()) return;
    localStorage.setItem(`${environment}_keys`, JSON.stringify(keys));
  }

  static getCurrentEnvironment(): "testnet" | "mainnet" {
    if (!this.isBrowser()) return "testnet";
    return (
      (localStorage.getItem("current_environment") as "testnet" | "mainnet") ||
      "testnet"
    );
  }

  static setCurrentEnvironment(environment: "testnet" | "mainnet"): void {
    if (!this.isBrowser()) return;
    localStorage.setItem("current_environment", environment);
  }

  /**
   * Resolves `true` when the server accepts the stored key and `false` when it rejects it
   * (or no key is stored). Rejects when the check itself could not complete (network failure
   * or a server error), so callers can offer a retry instead of reporting an expired session.
   */
  static async isAuthenticated(): Promise<boolean> {
    const merchant = this.getMerchantInfo();
    const keys = this.getApiKeys(this.getCurrentEnvironment());

    if (!merchant || !keys?.publicKey) return false;

    const response = await fetch("/api/auth/verify-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        publicKey: keys.publicKey,
        walletAddress: merchant.walletAddress,
      }),
    });

    if (response.status === 401) return false;
    if (!response.ok) throw new Error(`Key check failed with status ${response.status}`);

    const body: { success?: boolean } = await response.json();
    return body.success === true;
  }

  static clearAuth(): void {
    if (!this.isBrowser()) return;
    localStorage.removeItem("merchant");
    localStorage.removeItem("testnet_keys");
    localStorage.removeItem("mainnet_keys");
    localStorage.removeItem("current_environment");
    // Older versions stored the Clerk token and user id here. Nothing reads them; clear any that remain.
    localStorage.removeItem("clerkToken");
    localStorage.removeItem("clerkUserId");
  }

  static async makeAuthenticatedRequest(
    url: string,
    options: RequestInit = {},
    environment?: "testnet" | "mainnet"
  ): Promise<Response> {
    const currentEnv = environment || this.getCurrentEnvironment();
    const keys = this.getApiKeys(currentEnv);
    const merchant = this.getMerchantInfo();

    if (!keys?.publicKey || !merchant?.walletAddress) {
      throw new Error("No public key or wallet address found");
    }

    const headers = {
      ...options.headers,
      "x-api-key": keys.publicKey,
      "X-Environment": currentEnv,
    };

    return fetch(url, {
      ...options,
      headers,
    });
  }
}
