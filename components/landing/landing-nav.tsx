"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useMotionValueEvent, useScroll } from "framer-motion"
import { Menu } from "lucide-react"
import { SessionSignedIn, SessionSignedOut } from "@/components/session/session-provider"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { AccountMenu } from "@/components/landing/account-menu"
import { ctaCompactClass } from "@/components/landing/cta-button"
import { SIGN_IN_ROUTE } from "@/lib/auth-routes"
import { cn } from "@/lib/utils"

interface LandingNavProps {
  onScrollToSection: (sectionId: string) => void
}

const sectionLinks = [
  { label: "How it works", target: "how-it-works" },
  { label: "Product", target: "treasury" },
  { label: "Security", target: "why-egyptfi" },
]

const pageLinks = [
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
]

/**
 * Fixed top bar over every landing section: logo, section links centred on the page, and "Sign in" (or the
 * account menu once signed in) on the right. Clear at the top so the hero stickers drop in behind it; once
 * the page scrolls it gets a solid background, so section content never reads through it.
 */
export function LandingNav({ onScrollToSection }: LandingNavProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8))

  const go = (target: string) => {
    setMenuOpen(false)
    onScrollToSection(target)
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-150 motion-reduce:transition-none",
        scrolled ? "bg-background" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between px-4 md:grid md:h-20 md:grid-cols-[1fr_auto_1fr] md:px-10 xl:px-0">
        <Link href="/" className="flex h-11 items-center md:justify-self-start" aria-label="EgyptFi home">
          <Image
            src="/landing/logo-egyptfi.png"
            alt="EgyptFi"
            width={1080}
            height={323}
            priority
            className="h-10 w-auto dark:hidden md:h-12"
          />
          <Image
            src="/egyptfi_white-03.png"
            alt="EgyptFi"
            width={626}
            height={626}
            priority
            className="hidden h-14 w-14 object-contain dark:block"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex lg:gap-[50px]">
          {sectionLinks.map((link) => (
            <button
              key={link.target}
              type="button"
              onClick={() => go(link.target)}
              className="font-body text-lg text-copy-tertiary transition-colors hover:text-foreground"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:justify-self-end">
          <SessionSignedOut>
            <Button asChild variant="ghost" className="hidden h-11 rounded-full px-4 text-sm md:inline-flex">
              <Link href={SIGN_IN_ROUTE}>Sign in</Link>
            </Button>
          </SessionSignedOut>
          <SessionSignedIn>
            <div className="hidden md:block">
              <AccountMenu className={ctaCompactClass} />
            </div>
          </SessionSignedIn>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-11 w-11 md:hidden">
                <Menu className="h-6 w-6" aria-hidden />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="mt-8 flex flex-col gap-1">
                {sectionLinks.map((link) => (
                  <button
                    key={link.target}
                    type="button"
                    onClick={() => go(link.target)}
                    className="min-h-11 rounded-md px-3 py-2 text-left text-base font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {link.label}
                  </button>
                ))}
                {pageLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-11 items-center rounded-md px-3 py-2 text-base font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="mt-6 flex flex-col gap-3 px-3">
                <SessionSignedOut>
                  <Button asChild variant="outline" className="h-12 rounded-full">
                    <Link href={SIGN_IN_ROUTE} onClick={() => setMenuOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                </SessionSignedOut>
                <SessionSignedIn>
                  <Button asChild className="h-12 rounded-full">
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                </SessionSignedIn>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
