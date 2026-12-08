"use client"

import { useState, type ReactNode } from "react"
import AccountModal from "@/components/AccountModal"
import WalletModal from "@/components/WalletModal"
import { useDashboard } from "./dashboard-context"
import { SessionGate } from "./session-gate"
import { SidebarNav } from "./sidebar-nav"
import { TopBar } from "./top-bar"

/** Sidebar, top bar and the session gate shared by every dashboard screen. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { session, isWalletModalOpen, setWalletModalOpen, isAccountModalOpen, setAccountModalOpen, signOut } =
    useDashboard()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="min-h-dvh bg-background">
      <div className="flex w-full">
        <SidebarNav collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
        <div className="min-w-0 flex-1">
          <TopBar />
          <main id="main" className="px-4 py-4 md:px-5 md:py-6">
            <SessionGate
              session={session}
              onConnectWallet={() => setWalletModalOpen(true)}
              onSignOut={() => void signOut()}
            >
              {children}
            </SessionGate>
          </main>
        </div>
      </div>
      <WalletModal isOpen={isWalletModalOpen} onClose={() => setWalletModalOpen(false)} />
      <AccountModal isOpen={isAccountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </div>
  )
}
