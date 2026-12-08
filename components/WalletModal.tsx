"use client"

import { useState } from "react"
import { type Connector, useConnect } from "@starknet-react/core"
import { Loader2 } from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { type StarknetkitConnector, useStarknetkitConnectModal } from "starknetkit"
import { AuthDivider } from "@/components/auth/auth-divider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { availableConnectors } from "@/connectors"

interface WalletModalProps {
  isOpen: boolean
  onClose: () => void
}

const WALLETS: Record<string, { name: string; icon: string }> = {
  argentX: {
    name: "Ready Web",
    icon: "https://cdn.prod.website-files.com/680f9220d4668b0e40862420/68501db2b0ca6f407c20579f_ready-logo-linear-inverted.svg",
  },
  braavos: { name: "Braavos", icon: "https://braavos.app/assets/favicon.ico" },
  argentMobile: { name: "Ready Mobile", icon: "https://www.argent.xyz/favicon.ico" },
  argentWebWallet: { name: "Ready Email", icon: "https://www.argent.xyz/favicon.ico" },
}

/** Marks the "choose a wallet" button as the pending one, as it has no connector yet. */
const PICKER = "picker"

function Spinner() {
  return <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
}

const WalletModal = ({ isOpen, onClose }: WalletModalProps) => {
  const { connectAsync, connectors } = useConnect()
  const { resolvedTheme } = useTheme()
  const [pending, setPending] = useState<string | null>(null)

  const { starknetkitConnectModal } = useStarknetkitConnectModal({
    connectors: availableConnectors as StarknetkitConnector[],
    modalTheme: resolvedTheme === "dark" ? "dark" : "light",
  })

  const connect = async (id: string, pickConnector: () => Promise<Connector | null>) => {
    try {
      setPending(id)
      const connector = await pickConnector()
      if (!connector) return
      await connectAsync({ connector })
      toast.success("Wallet connected")
      onClose()
    } catch {
      toast.error("We couldn't connect your wallet. Please try again.")
    } finally {
      setPending(null)
    }
  }

  const pickFromList = async () => {
    const { connector } = await starknetkitConnectModal()
    return (connector as Connector | null) ?? null
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] gap-5 overflow-y-auto rounded-3xl border-hairline bg-card sm:max-w-sm sm:rounded-3xl">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="font-display text-xl font-medium text-foreground">Connect your wallet</DialogTitle>
          <DialogDescription>Choose a wallet to continue.</DialogDescription>
        </DialogHeader>

        <Button
          className="h-12 w-full gap-2 rounded-full"
          onClick={() => void connect(PICKER, pickFromList)}
          disabled={pending !== null}
          aria-busy={pending === PICKER || undefined}
        >
          {pending === PICKER && <Spinner />}
          {pending === PICKER ? "Connecting…" : "Choose a wallet"}
        </Button>

        <AuthDivider>Or connect directly</AuthDivider>

        <ul className="space-y-2.5">
          {connectors.map((connector) => {
            const wallet = WALLETS[connector.id]
            const isPending = pending === connector.id
            return (
              <li key={connector.id}>
                <Button
                  variant="outline"
                  className="h-14 w-full justify-start gap-3 rounded-full border-hairline bg-transparent px-5"
                  onClick={() => void connect(connector.id, async () => connector)}
                  disabled={pending !== null}
                  aria-busy={isPending || undefined}
                >
                  <span className="flex size-7 shrink-0 items-center justify-center">
                    {isPending ? (
                      <Spinner />
                    ) : (
                      wallet && (
                        <img
                          src={wallet.icon}
                          alt=""
                          className="size-7"
                          onError={(event) => {
                            event.currentTarget.style.visibility = "hidden"
                          }}
                        />
                      )
                    )}
                  </span>
                  {wallet?.name ?? connector.id}
                </Button>
              </li>
            )
          })}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

export default WalletModal
