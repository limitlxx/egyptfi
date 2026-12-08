import {
  Bell,
  ChartLine,
  Code,
  HandCoins,
  LayoutGrid,
  Lock,
  Settings,
  Shield,
  Wallet,
  type LucideIcon,
} from "lucide-react"

export type NavGroup = "home" | "money" | "manage" | "account"

export interface NavItem {
  key: string
  label: string
  href: string
  icon: LucideIcon
  group: NavGroup
  /** Desktop sidebar pins this item to the bottom, as in the Figma frame. */
  pinned?: boolean
  /** Mobile-only: on desktop the top bar bell covers it. */
  mobileOnly?: boolean
}

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  home: "Home",
  money: "Money",
  manage: "Manage",
  account: "Account",
}

export const NAV_ITEMS: NavItem[] = [
  { key: "overview", label: "Overview", href: "/dashboard", icon: LayoutGrid, group: "home" },
  { key: "payment", label: "Payment", href: "/dashboard/payments", icon: Wallet, group: "money" },
  { key: "settlement", label: "Settlement", href: "/dashboard/settlement", icon: HandCoins, group: "money" },
  { key: "treasury", label: "Treasury", href: "/dashboard/treasury", icon: Lock, group: "money" },
  { key: "analytics", label: "Analytics", href: "/dashboard/analytics", icon: ChartLine, group: "manage" },
  { key: "integration", label: "Integration", href: "/dashboard/integration", icon: Code, group: "manage" },
  { key: "verification", label: "Verification", href: "/dashboard/verification", icon: Shield, group: "account" },
  { key: "notification", label: "Notification", href: "/dashboard/notifications", icon: Bell, group: "account", mobileOnly: true },
  { key: "settings", label: "Setting", href: "/dashboard/settings", icon: Settings, group: "account", pinned: true },
]

/** True when `item` is the current screen or an ancestor of it. */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/dashboard") return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}
