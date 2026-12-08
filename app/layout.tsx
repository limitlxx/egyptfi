import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { NetworkStatusProvider } from "@/components/NetworkStatusProvider";
import { AuthGate } from "@/components/session/auth-gate";
import { SessionProvider } from "@/components/session/session-provider";
import { ChipiProvider } from "@chipi-stack/nextjs";
import { ClerkProvider } from '@clerk/nextjs'
import { Inter, Manrope, Open_Sans } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EgyptFi",
  description: "The Future of Decentralized Finance for Merchants",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
    <html
      lang="en"
      suppressHydrationWarning={true}
      className={`${manrope.variable} ${openSans.variable} ${inter.variable}`}
    >
      <body>
        <NetworkStatusProvider>
          <Providers>
         
              <ChipiProvider>
                <SessionProvider>
                  <AuthGate>{children}</AuthGate>
                </SessionProvider>
                <Toaster position="top-right" closeButton />
              </ChipiProvider>
            
          </Providers>
        </NetworkStatusProvider>
      </body>
    </html>
    </ClerkProvider>
  );
}
