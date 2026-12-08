import { AuthManager } from "@/lib/auth-utils"
import type { MerchantLoginResponse } from "@/lib/api-client"

type LoginMerchant = NonNullable<MerchantLoginResponse["merchant"]>

/**
 * Stores what a successful `/api/merchants/login` returned: the merchant's display info and the public keys
 * (never a secret), with the testnet environment selected. The one place both sign-in paths save a session.
 */
export function saveMerchantLogin(merchant: LoginMerchant): void {
  AuthManager.setMerchantInfo({
    id: merchant.id,
    businessName: merchant.business_name,
    businessEmail: merchant.business_email,
    walletAddress: merchant.wallet_address,
    createdAt: merchant.created_at,
    webhookUrl: merchant.webhook,
    phone: merchant.phone,
    defaultCurrency: merchant.local_currency,
    businessLogo: merchant.business_logo,
  })

  const { testnet, mainnet } = merchant.apikeys ?? {}
  if (testnet) AuthManager.setApiKeys("testnet", { publicKey: testnet.public_key })
  if (mainnet) AuthManager.setApiKeys("mainnet", { publicKey: mainnet.public_key })
  AuthManager.setCurrentEnvironment("testnet")
}

type StoredMerchant = NonNullable<ReturnType<typeof AuthManager.getMerchantInfo>>

/** Saves changed profile fields and tells the session, which listens for storage changes, to re-read them. */
export function updateStoredMerchant(changes: Partial<StoredMerchant>): void {
  const current = AuthManager.getMerchantInfo()
  if (!current) return
  AuthManager.setMerchantInfo({ ...current, ...changes })
  window.dispatchEvent(new Event("storage"))
}
