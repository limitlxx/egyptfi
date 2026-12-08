"use client"

import Link from "next/link"
import { CircleUser, LogOut, Palette, Settings, Wallet } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { truncateMiddle } from "@/lib/format"
import { useDashboard } from "./dashboard-context"

export function ProfileMenu() {
  const { session, setAccountModalOpen, signOut } = useDashboard()
  const { merchant, walletAddress } = session
  const name = merchant?.businessName || "Your business"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${name}`}
          className="flex size-11 items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted"
        >
          <CircleUser className="size-6 md:size-6" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          {merchant?.businessEmail && (
            <p className="truncate text-xs font-normal text-muted-foreground">{merchant.businessEmail}</p>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {walletAddress && (
          <DropdownMenuItem className="min-h-11" onSelect={() => setAccountModalOpen(true)}>
            <Wallet className="mr-2 size-4" aria-hidden />
            Wallet {truncateMiddle(walletAddress)}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className="min-h-11">
          <Link href="/dashboard/settings#branding">
            <Palette className="mr-2 size-4" aria-hidden />
            Branding
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11">
          <Link href="/dashboard/settings">
            <Settings className="mr-2 size-4" aria-hidden />
            Setting
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11" onSelect={() => void signOut()}>
          <LogOut className="mr-2 size-4" aria-hidden />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
