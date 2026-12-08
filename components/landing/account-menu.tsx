"use client"

import Link from "next/link"
import { LayoutDashboard, User, LogOut, UserCog } from "lucide-react"
import { useClerk } from "@clerk/nextjs"
import { useSession } from "@/components/session/session-provider"
import { CtaButton } from "@/components/landing/cta-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface AccountMenuProps {
  className?: string
}

/** Signed-in nav control: the Dashboard button opens a menu with the dashboard, account settings and sign out. */
export function AccountMenu({ className }: AccountMenuProps) {
  const { openUserProfile } = useClerk()
  const { merchant, signOut } = useSession()
  const email = merchant?.businessEmail

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <CtaButton
          className={className}
          icon={<User aria-hidden className="size-5" />}
        >
          Dashboard
        </CtaButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {email ? (
          <>
            <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem asChild className="min-h-11 cursor-pointer gap-3">
          <Link href="/dashboard">
            <LayoutDashboard aria-hidden className="size-4" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11 cursor-pointer gap-3" onSelect={() => openUserProfile()}>
          <UserCog aria-hidden className="size-4" />
          Manage account
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11 cursor-pointer gap-3" onSelect={() => void signOut()}>
          <LogOut aria-hidden className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
