"use client"

import { useSession } from "@/components/session/session-provider"
import Loading from "../loading"
import { BusinessForm } from "./business-form"
import { LogoCard } from "./logo-card"
import { WalletCard } from "./wallet-card"
import { WebhookForm } from "./webhook-form"

/** Values come from the stored sign-in, not the profile endpoint, which also returns wallet secrets. */
export function SettingsView() {
  const { merchant } = useSession()
  if (!merchant) return <Loading />

  return (
    <div className="mx-auto w-full max-w-[787px] space-y-6">
      <BusinessForm key={`business-${merchant.id}`} merchant={merchant} />
      <LogoCard merchant={merchant} />
      <WebhookForm key={`webhook-${merchant.id}`} merchant={merchant} />
      <WalletCard merchant={merchant} />
    </div>
  )
}
