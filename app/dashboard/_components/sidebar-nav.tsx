"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { NAV_GROUP_LABELS, NAV_ITEMS, isNavItemActive, type NavGroup, type NavItem } from "./nav-items"

function useActiveKey() {
  const pathname = usePathname()
  return NAV_ITEMS.find((item) => isNavItemActive(item, pathname))?.key ?? null
}

interface NavLinkProps {
  item: NavItem
  active: boolean
  collapsed?: boolean
  onNavigate?: () => void
}

function NavLink({ item, active, collapsed, onNavigate }: NavLinkProps) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "flex min-h-14 items-center gap-5 px-6 py-3 text-base text-copy-secondary transition-colors duration-150",
        "hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        active && "bg-accent text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon className="size-6 shrink-0" aria-hidden />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  )
}

interface SidebarNavProps {
  collapsed: boolean
  onToggle: () => void
}

/** Desktop sidebar: flat list with Setting pinned to the bottom, as in the Figma frame. */
export function SidebarNav({ collapsed, onToggle }: SidebarNavProps) {
  const activeKey = useActiveKey()
  const main = NAV_ITEMS.filter((item) => !item.pinned && !item.mobileOnly)
  const pinned = NAV_ITEMS.filter((item) => item.pinned)

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col bg-muted pt-4.5 pb-8 md:sticky md:top-0 md:flex md:h-dvh md:self-start md:overflow-y-auto",
        collapsed ? "w-20 px-2" : "w-66 px-5",
      )}
    >
      <div className={cn("flex items-center justify-between", collapsed && "flex-col gap-4")}>
        <span className="font-sans text-base font-semibold text-copy-secondary">
          {collapsed ? "EF" : "EGYPTFI"}
        </span>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="flex size-11 items-center justify-center rounded-md text-copy-secondary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PanelLeft className="size-6" aria-hidden />
        </button>
      </div>

      <nav aria-label="Dashboard" className="mt-16 flex flex-1 flex-col justify-between">
        <ul className="flex flex-col gap-2.5">
          {main.map((item) => (
            <li key={item.key}>
              <NavLink item={item} active={activeKey === item.key} collapsed={collapsed} />
            </li>
          ))}
        </ul>
        <ul className="mt-8">
          {pinned.map((item) => (
            <li key={item.key}>
              <NavLink item={item} active={activeKey === item.key} collapsed={collapsed} />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

/** Mobile menu list: grouped under HOME, MONEY, MANAGE and ACCOUNT, as in the Figma mobile nav. */
export function MobileNavList({ onNavigate }: { onNavigate: () => void }) {
  const activeKey = useActiveKey()
  const groups = Object.keys(NAV_GROUP_LABELS) as NavGroup[]

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-8">
      {groups.map((group) => (
        <div key={group}>
          <p className="text-base uppercase text-copy-secondary">{NAV_GROUP_LABELS[group]}</p>
          <ul className="mt-2.5 flex flex-col gap-2.5">
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => (
              <li key={item.key}>
                <NavLink item={item} active={activeKey === item.key} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
