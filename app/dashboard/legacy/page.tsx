import { LegacyDashboard } from "./legacy-dashboard"

const LEGACY_TABS: Record<string, string> = {
  payments: "payments",
  settlement: "payments",
  yields: "yields",
  developer: "developer",
  branding: "branding",
  settings: "settings",
  verification: "payments",
}

export default async function LegacyDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab = "payments" } = await searchParams
  return <LegacyDashboard initialTab={LEGACY_TABS[tab] ?? "payments"} openKyc={tab === "verification"} />
}
