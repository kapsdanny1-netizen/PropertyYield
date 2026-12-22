import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Wallet,
  PieChart,
  TrendingUp,
  Landmark,
  FileText,
  ArrowRight,
  ShieldCheck,
  Calculator,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, CtaBanner } from "@/components/marketing/marketing-blocks";
import { Reveal } from "@/components/shared/common";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Learn how fractional real estate ownership, full acquisitions, virtual wallets and simulated monthly rental distributions work on PropertyYield.",
};

const STEPS = [
  {
    number: "01",
    icon: Building2,
    title: "Discover & compare properties",
    text: "Browse apartments, penthouses, villas, townhomes and commercial buildings across Lagos, Port Harcourt, London, Dubai, New York, Lisbon, Miami, Cape Town, Tokyo, Bali and Austin. Use our filters for price, type, yield and fractional availability — then put up to 4 properties side by side in Compare.",
  },
  {
    number: "02",
    icon: Landmark,
    title: "Understand the SPV model",
    text: "Each real-world property structure is represented by a dedicated special purpose vehicle (SPV). Shares of the vehicle are offered at a fixed share price, so you know your exact percentage ownership and rental rights before buying.",
  },
  {
    number: "03",
    icon: Wallet,
    title: "Allocate from your virtual wallet",
    text: "Sign up to receive $250,000 in simulated capital. Choose Fractional mode to buy a specific number of shares (subject to the minimum ticket) or Full mode to acquire all remaining shares in an offering.",
  },
  {
    number: "04",
    icon: TrendingUp,
    title: "Collect rent & track performance",
    text: "Rental distributions are calculated from net annual yield — gross rent minus operating expenses and management fees. Trigger simulated payouts in your dashboard, inspect historical income charts and download personal PDF statements.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <PageHeader
        eyebrow="How PropertyYield Works"
        title={
          <>
            Real-estate investing,{" "}
            <span className="text-gradient-gold">broken down simply</span>
          </>
        }
        description="Fractional shares, transparent financials, monthly income mechanics and a $250,000 virtual wallet — here is the complete journey from sign-up to rental payouts."
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/properties">
              Explore Properties <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="glass" asChild>
            <Link href="/register">Open Free Demo Account</Link>
          </Button>
        </div>
      </PageHeader>

      <section className="container py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-border shadow-glass">
            <Image
              src="/images/how-it-works.jpg"
              alt="Modern real estate architecture and investment analysis"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 560px"
            />
          </div>
          <div className="space-y-6">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal key={s.number} delay={i * 0.08}>
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold tracking-widest text-gold-ink">
                        STEP {s.number}
                      </span>
                      <h3 className="mt-0.5 font-display text-xl font-bold">{s.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/30 py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              The math behind your payouts
            </h2>
            <p className="mt-3 text-muted-foreground">
              We keep yield calculations clear and auditable — no opaque fee layers.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Calculator,
                title: "Net Annual Yield",
                formula: "(Gross Rent − OpEx) / Asset Value",
                body: "Each listing publishes its operating expense ratio (16–20%) so you can verify how gross rent turns into net distributable cash.",
              },
              {
                icon: PieChart,
                title: "Your Share of Rent",
                formula: "Shares × Share Price × Net Yield ÷ 12",
                body: "For example, 100 shares at $100/share in a 10.6% yield building earns $1,060/year — about $88 per simulated monthly payout.",
              },
              {
                icon: ShieldCheck,
                title: "Valuation & Appreciation",
                formula: "Current Value = Shares × Share Price × Multiplier",
                body: "Property pages show a valuation multiplier reflecting independent appraisal movement on top of your original offering price.",
              },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="glass-card rounded-3xl p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400/15 text-gold-ink">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold">{c.title}</h3>
                  <div className="mt-3 rounded-xl border border-gold-400/20 bg-gold-400/5 px-3.5 py-2.5 font-mono text-xs font-semibold text-gold-ink">
                    {c.formula}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <PieChart className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold">Fractional Mode</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Buy between the minimum shares (often just 1–10 shares) and the number of shares still
              available on the market. Ideal for building a diversified income portfolio across
              multiple cities with smaller tickets.
            </p>
            <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
              <li>• Entry tickets starting at $50–$1,000</li>
              <li>• Own alongside other simulated investors</li>
              <li>• Progress bar shows % of building already funded</li>
            </ul>
          </div>
          <div className="glass-card rounded-3xl p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400/15 text-gold-ink">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold">Full Ownership Mode</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Acquire all remaining available shares in a single order. Two curated opportunities —
              Bantry Bay Coastal Residence ($198k) and Shoreditch Tech Exchange ($3.2M) — are offered
              exclusively for full ownership.
            </p>
            <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
              <li>• Buy 100% of brand-new 0%-pre-sold offerings</li>
              <li>• Automatic wallet top-up prompt if funds are short</li>
              <li>• Full asset income stream on every simulated cycle</li>
            </ul>
          </div>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
