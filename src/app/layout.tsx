import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CompareTray } from "@/components/compare/compare-tray";

export const metadata: Metadata = {
  title: {
    default: "PropertyYield — Institutional Real Estate, Fractionally Owned",
    template: "%s · PropertyYield",
  },
  description:
    "Own fractional shares in curated apartments, villas and commercial buildings across global cities. Earn simulated monthly rental income with $250,000 in virtual capital on PropertyYield (Demo Mode).",
  keywords: [
    "real estate investment",
    "fractional ownership",
    "rental income",
    "PropertyYield",
    "property portfolio",
  ],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "PropertyYield — Institutional Real Estate, Fractionally Owned",
    description:
      "Build a global rental property portfolio with fractional shares, transparent yields and monthly rental income. Demo Mode.",
    images: ["/images/hero.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050912",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground flex flex-col overflow-x-hidden">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareTray />
        </Providers>
      </body>
    </html>
  );
}
