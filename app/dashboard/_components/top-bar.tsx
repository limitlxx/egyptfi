"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Menu } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useState } from "react"
import { PaymentSearch } from "./payment-search"
import { ProfileMenu } from "./profile-menu"
import { MobileNavList } from "./sidebar-nav"
import { ThemeToggle } from "./theme-toggle"
import { TierPill } from "./tier-pill"
import { NAV_ITEMS } from "./nav-items"

/** Screens whose title differs from their nav label. */
const ROUTE_TITLES: Record<string, string> = {
  "/dashboard/payments/new": "Create a Payment",
}

function pageTitle(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname]
  if (/^\/dashboard\/payments\/[^/]+$/.test(pathname)) return "Payment details"
  const match = NAV_ITEMS.filter((item) => (item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)))
    .sort((a, b) => b.href.length - a.href.length)[0]
  return match?.label ?? "Dashboard"
}

/** Desktop: page title with status and tools. Mobile: menu button, wordmark and profile. */
export function TopBar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const title = pathname.startsWith("/dashboard/legacy") ? null : pageTitle(pathname)

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 bg-background shadow-bar px-4 md:px-5">
      <div className="flex items-center gap-2 md:hidden">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open menu"
              className="flex size-11 items-center justify-center rounded-md text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Menu className="size-6" aria-hidden />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-full max-w-none gap-0 bg-muted px-5 py-8 sm:max-w-sm">
            <SheetTitle className="px-1 pb-8 font-sans text-base font-semibold text-copy-secondary">EGYPTFI</SheetTitle>
            <SheetDescription className="sr-only">Dashboard navigation</SheetDescription>
            <MobileNavList onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <Link href="/dashboard" className="font-sans text-base font-semibold text-copy-secondary">
          EGYPTFI
        </Link>
      </div>

      {title ? (
        <h1 className="hidden font-display text-[22px] font-normal text-hero-title md:block">{title}</h1>
      ) : (
        <span className="hidden md:block" />
      )}

      <div className="flex items-center gap-1 md:gap-3">
        <div className="hidden md:block">
          <TierPill />
        </div>
        <div className="hidden items-center gap-1 md:flex">
          <PaymentSearch />
          <ThemeToggle />
          <Link
            href="/dashboard/notifications"
            aria-label="Notifications"
            className="flex size-11 items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Bell className="size-6" aria-hidden />
          </Link>
        </div>
        <ProfileMenu />
      </div>
    </header>
  )
}
