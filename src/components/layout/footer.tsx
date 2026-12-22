import Link from "next/link";
import { ShieldCheck, Linkedin, Instagram, Youtube } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CurrencySelector } from "@/components/currency/currency-selector";

export function Footer() {
  return (
    <footer className="relative mt-0 overflow-hidden bg-navy-950 text-slate-300 border-t border-white/10">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-80 w-80 rounded-full bg-gold-400/10 blur-[120px]" />
      <div className="container relative py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <Logo textClassName="text-white" href="/" />
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Institutional-quality real estate made accessible. Invest in full or fractional
              ownership of curated properties across the world&apos;s most dynamic cities and earn
              passive rental income.
            </p>
            <div className="flex items-start gap-2.5 rounded-xl border border-gold-400/20 bg-gold-400/5 p-3.5 text-xs text-gold-100/90">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <p className="leading-relaxed text-slate-300">
                <span className="font-semibold text-gold-300">Demo Mode active.</span> All properties,
                balances and investments are simulated. No real money or securities are handled.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1">
              {[
                { icon: Linkedin, label: "LinkedIn" },
                { icon: Instagram, label: "Instagram" },
                { icon: Youtube, label: "YouTube" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-gold-400/40 hover:text-gold-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Marketplace</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/properties" className="hover:text-gold-300 transition-colors">Explore Properties</Link></li>
              <li><Link href="/compare" className="hover:text-gold-300 transition-colors">Compare Properties</Link></li>
              <li><Link href="/wishlist" className="hover:text-gold-300 transition-colors">Saved Wishlist</Link></li>
              <li><Link href="/properties?fractional=true" className="hover:text-gold-300 transition-colors">Fractional Deals</Link></li>
              <li><Link href="/properties?type=COMMERCIAL" className="hover:text-gold-300 transition-colors">Commercial Assets</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Investor Centre</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/dashboard" className="hover:text-gold-300 transition-colors">Investor Dashboard</Link></li>
              <li><Link href="/portfolio" className="hover:text-gold-300 transition-colors">My Portfolio</Link></li>
              <li><Link href="/documents" className="hover:text-gold-300 transition-colors">Document Vault</Link></li>
              <li><Link href="/notifications" className="hover:text-gold-300 transition-colors">Notifications & Emails</Link></li>
              <li><Link href="/settings" className="hover:text-gold-300 transition-colors">Settings & Profile</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Company</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/how-it-works" className="hover:text-gold-300 transition-colors">How It Works</Link></li>
              <li><Link href="/about" className="hover:text-gold-300 transition-colors">Why PropertyYield</Link></li>
              <li><Link href="/faq" className="hover:text-gold-300 transition-colors">FAQ & Help</Link></li>
              <li><Link href="/admin" className="hover:text-gold-300 transition-colors">Admin Console</Link></li>
            </ul>
            <div className="pt-3">
              <p className="mb-2 text-xs text-slate-500">Display currency</p>
              <CurrencySelector />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} PropertyYield. All rights reserved.</p>
          <p className="max-w-2xl sm:text-right leading-relaxed">
            Demo Mode · Projected yields are illustrative targets, not guarantees. Nothing on this
            platform constitutes financial or investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
