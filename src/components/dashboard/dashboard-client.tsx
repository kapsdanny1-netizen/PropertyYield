"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Coins,
  Download,
  LayoutGrid,
  LineChart,
  PieChart,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type {
  IncomePayment,
  PortfolioSummary,
  HoldingWithDetails,
  Property,
  Transaction,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  PortfolioTimelineChart,
  RentalIncomeChart,
} from "@/components/charts/charts";
import { PropertyCard } from "@/components/properties/property-card";
import { WalletTopUpDialog } from "@/components/wallet/top-up-dialog";
import { useMoney } from "@/store/use-currency";
import { useLiveTicks } from "@/hooks/use-live-ticks";
import { formatMonthLabel, formatRelativeTime } from "@/lib/utils";

export function DashboardClient({
  userName,
  summary,
  enrichedHoldings,
  incomeSeries,
  timeline,
  transactions,
  incomePayments,
  recommended,
}: {
  userName: string;
  summary: PortfolioSummary;
  enrichedHoldings: HoldingWithDetails[];
  incomeSeries: { label: string; shortLabel: string; income: number; projected: number }[];
  timeline: { label: string; value: number; invested: number }[];
  transactions: Transaction[];
  incomePayments: IncomePayment[];
  recommended: Property[];
}) {
  const { format } = useMoney();
  const router = useRouter();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [payingRent, setPayingRent] = useState(false);
  const [chartTab, setChartTab] = useState<"income" | "value">("income");

  const live = useLiveTicks(summary.currentValue, enrichedHoldings.length > 0);
  const firstName = userName.split(" ")[0] || "Investor";

  async function simulateRent() {
    setPayingRent(true);
    try {
      const res = await fetch("/api/investments/distribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to simulate payout");
      if (data.totalPaid > 0) {
        toast.success(`Rental payout simulated! ${format(data.totalPaid)} credited across ${data.count} payment(s).`);
      } else {
        toast.info("No rent due yet — buy shares in an active property first to earn simulated rent.");
      }
      window.dispatchEvent(new Event("py:notifications-updated"));
      router.refresh();
    } catch (e: any) {
      toast.error(e.message || "Payout failed");
    } finally {
      setPayingRent(false);
    }
  }

  const kpis = [
    {
      label: "Total Invested",
      value: format(summary.totalInvested),
      sub: `Cost basis in ${summary.propertiesCount} propert${summary.propertiesCount === 1 ? "y" : "ies"}`,
      icon: PieChart,
      iconBg: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
    },
    {
      label: "Current Portfolio Value",
      value: format(live.value),
      sub:
        summary.currentValue > 0
          ? `${summary.totalGain >= 0 ? "+" : ""}${format(summary.totalGain)} unrealized gain`
          : "Buy your first property below",
      icon: LineChart,
      iconBg: "bg-emerald-500/15 text-emerald-500 dark:text-emerald-400",
      trend: summary.totalGain >= 0,
    },
    {
      label: "Total Rental Income",
      value: format(summary.totalRentalIncome),
      sub: `Est. +${format(summary.projectedMonthlyIncome)}/month run-rate`,
      icon: Coins,
      iconBg: "bg-gold-400/15 text-gold-ink",
    },
    {
      label: "Average Net Yield",
      value: `${summary.averageYield.toFixed(2)}%`,
      sub: "Weighted annual rental yield on current value",
      icon: TrendingUp,
      iconBg: "bg-violet-500/15 text-violet-500 dark:text-violet-400",
    },
  ];

  return (
    <div className="bg-background pb-20 text-foreground">
      {/* Top header */}
      <section className="relative overflow-hidden bg-navy-950 pt-10 pb-24 text-white">
        <div className="absolute inset-0 bg-hero-radial opacity-80" />
        <div className="container relative">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-gold-400/15 px-3 py-1 text-[11px] font-bold text-gold-300 border border-gold-400/25">
                  Investor Dashboard
                </span>
                <span className="text-[11px] font-medium text-slate-400">Demo Mode · Simulated portfolio</span>
              </div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Welcome back, {firstName} 👋
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                Here&apos;s how your global rental property portfolio is performing today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="glass"
                onClick={simulateRent}
                disabled={payingRent || summary.holdingsCount === 0}
              >
                <Coins className="mr-1.5 h-4 w-4 text-gold-300" />
                {payingRent ? "Distributing..." : "Simulate Rent Payout"}
              </Button>
              <Button onClick={() => setTopUpOpen(true)}>
                <Plus className="mr-1 h-4 w-4" /> Top Up Wallet
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container -mt-16">
        {/* KPI cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((k, i) => {
            const Icon = k.icon;
            return (
              <motion.div
                key={k.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-3xl p-6 shadow-glass"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">{k.label}</span>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${k.iconBg}`}>
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                </div>
                <div className="mt-4 font-display text-2xl font-extrabold tracking-tight tab-number sm:text-[28px]">
                  {k.value}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{k.sub}</p>
                {k.label === "Current Portfolio Value" && summary.holdingsCount > 0 && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Simulated live ticks
                    {Math.abs(live.lastMove) > 0.01 && (
                      <span className={live.lastMove >= 0 ? "text-emerald-500 font-semibold" : "text-red-400 font-semibold"}>
                        ({live.lastMove >= 0 ? "+" : ""}
                        {format(live.lastMove, { decimals: 2 })})
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Wallet banner */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl border border-gold-400/20 bg-gradient-to-r from-gold-400/[0.12] via-card to-card p-5 sm:flex-row sm:items-center sm:px-7">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-ink">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Virtual Wallet Balance</div>
                <div className="font-display text-xl font-extrabold tab-number">
                  {format(summary.walletBalance)}
                </div>
              </div>
            </div>
            <div className="hidden h-10 w-px bg-border sm:block" />
            <div>
              <div className="text-xs text-muted-foreground">Total Net Worth (cash + properties)</div>
              <div className="font-display text-lg font-bold text-gold-ink tab-number">
                {format(summary.currentValue + summary.walletBalance)}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/documents">
                <Download className="mr-1.5 h-3.5 w-3.5" /> Portfolio Statement PDF
              </Link>
            </Button>
            <Button size="sm" variant="outline-gold" onClick={() => setTopUpOpen(true)}>
              Add Virtual Funds
            </Button>
          </div>
        </div>

        {/* Charts */}
        <div className="mt-8 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
          <div className="glass-card min-w-0 rounded-3xl p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">
                  {chartTab === "income" ? "Rental Income Performance" : "Portfolio Value Growth"}
                </h2>
                <p className="text-xs text-muted-foreground">Last 12 months · Simulated distributions</p>
              </div>
              <div className="flex items-center rounded-xl bg-secondary/80 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setChartTab("income")}
                  className={`rounded-lg px-3 py-1.5 transition-colors ${
                    chartTab === "income" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  Rental Income
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab("value")}
                  className={`rounded-lg px-3 py-1.5 transition-colors ${
                    chartTab === "value" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  Value vs Cost
                </button>
              </div>
            </div>
            {chartTab === "income" ? (
              <RentalIncomeChart
                data={incomeSeries}
                projected={summary.projectedMonthlyIncome}
                formatValue={(v) => format(v, { compact: true })}
                height={290}
              />
            ) : (
              <PortfolioTimelineChart
                data={timeline}
                formatValue={(v) => format(v, { compact: true })}
                height={290}
              />
            )}
          </div>

          {/* Performance summary card */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Performance Summary</h2>
                <Badge variant="success">Live Demo</Badge>
              </div>
              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <span className="text-muted-foreground">Projected annual income</span>
                  <span className="font-bold text-emerald-500 dark:text-emerald-400">
                    {format(summary.projectedAnnualIncome)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <span className="text-muted-foreground">Projected monthly income</span>
                  <span className="font-bold">{format(summary.projectedMonthlyIncome)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <span className="text-muted-foreground">Total unrealized gain</span>
                  <span
                    className={`font-bold ${
                      summary.totalGain >= 0
                        ? "text-emerald-500 dark:text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {summary.totalGain >= 0 ? "+" : ""}
                    {format(summary.totalGain)} ({summary.totalGainPct}%)
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <span className="text-muted-foreground">Active holdings</span>
                  <span className="font-bold">{summary.holdingsCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total rent collected</span>
                  <span className="font-bold text-gold-ink">{format(summary.totalRentalIncome)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-gold-400/[0.08] border border-gold-400/20 p-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5 font-bold text-gold-ink mb-1">
                <Sparkles className="h-3.5 w-3.5" /> Passive income simulator
              </span>
              Click &ldquo;Simulate Rent Payout&rdquo; anytime to collect your holdings&apos; monthly rent immediately and watch it land in your virtual wallet.
            </div>
          </div>
        </div>

        {/* My Properties */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">My Properties</h2>
              <p className="text-sm text-muted-foreground">
                Buildings where you hold fractional or full ownership shares.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link href="/portfolio">Full Portfolio &amp; Sell <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
              </Button>
              <Button asChild>
                <Link href="/properties">Explore More</Link>
              </Button>
            </div>
          </div>

          {enrichedHoldings.length === 0 ? (
            <div className="glass-card mb-10 rounded-3xl p-10 text-center">
              <LayoutGrid className="mx-auto h-12 w-12 text-gold-ink/60" />
              <h3 className="mt-4 font-display text-xl font-bold">You haven&apos;t invested in any buildings yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                You have {format(summary.walletBalance)} in your virtual wallet. Pick a property below and start with as little as {format(50)} per share.
              </p>
              <Button asChild className="mt-6">
                <Link href="/properties">Browse All {format(50)}+ Shares</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {enrichedHoldings.map((h) => (
                <div
                  key={h.holding.id}
                  className="glass-card grid gap-5 rounded-2xl p-4 sm:p-5 lg:grid-cols-[1.5fr_1fr_1fr_auto] lg:items-center"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/properties/${h.property.slug}`}
                      className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl"
                    >
                      <Image src={h.property.images[0]} alt={h.property.title} fill className="object-cover" sizes="120px" />
                    </Link>
                    <div>
                      <Link href={`/properties/${h.property.slug}`} className="font-display text-sm font-bold hover:text-gold-ink sm:text-base line-clamp-1">
                        {h.property.title}
                      </Link>
                      <div className="mt-1 text-xs text-muted-foreground">{h.property.city}, {h.property.country}</div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                        <Badge variant="secondary">{h.holding.shares.toLocaleString()} shares</Badge>
                        <Badge variant="outline">{h.ownershipPct.toFixed(2)}% owned</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-1">
                    <div className="text-[11px] text-muted-foreground">Current value</div>
                    <div className="font-display text-base font-bold tab-number lg:text-lg">
                      {format(h.currentValue)}
                    </div>
                    <div className="text-[11px]">
                      <span className={h.gainLoss >= 0 ? "text-emerald-500 dark:text-emerald-400 font-semibold" : "text-red-400 font-semibold"}>
                        {h.gainLoss >= 0 ? "+" : ""}
                        {format(h.gainLoss, { compact: true })} ({h.gainLossPct >= 0 ? "+" : ""}
                        {h.gainLossPct}%)
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-1">
                    <div className="text-[11px] text-muted-foreground">Est. monthly income</div>
                    <div className="font-bold text-emerald-500 dark:text-emerald-400 tab-number">
                      {format(h.monthlyIncome)}
                    </div>
                    <div className="text-[11px] text-muted-foreground">Yield {h.property.expectedYield}%</div>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:flex-col">
                    <Button size="sm" asChild className="flex-1">
                      <Link href={`/invest/${h.property.id}?mode=FRACTIONAL`}>Add Shares</Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild className="flex-1">
                      <Link href="/portfolio">Manage</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Activity & Recent Rent Payments */}
        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="glass-card min-w-0 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold">Recent Activity</h2>
              <Link href="/notifications" className="text-xs font-semibold text-gold-ink hover:underline">
                Email log →
              </Link>
            </div>

            {transactions.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No transactions yet. Investments, wallet top-ups and rent payouts will appear here.
              </p>
            ) : (
              <div className="space-y-4">
                {transactions.map((t) => {
                  const isCredit =
                    t.type === "RENT_PAYOUT" ||
                    t.type === "WALLET_TOPUP" ||
                    t.type === "SHARE_SALE";
                  const Icon =
                    t.type === "RENT_PAYOUT"
                      ? Coins
                      : t.type === "WALLET_TOPUP"
                        ? ArrowDownLeft
                        : t.type === "SHARE_SALE"
                          ? TrendingUp
                          : Building2;
                  return (
                    <div key={t.id} className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isCredit
                              ? "bg-emerald-500/12 text-emerald-500 dark:text-emerald-400"
                              : "bg-blue-500/12 text-blue-500 dark:text-blue-400"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold sm:text-sm">{t.description}</div>
                          <div className="truncate text-[11px] text-muted-foreground">
                            {formatRelativeTime(t.createdAt)} · {t.reference}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`shrink-0 font-display text-xs font-bold sm:text-sm tab-number ${
                          isCredit ? "text-emerald-500 dark:text-emerald-400" : ""
                        }`}
                      >
                        {isCredit ? "+" : "−"}
                        {format(t.amount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="glass-card min-w-0 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold">Latest Rental Income</h2>
              <Link href="/portfolio" className="text-xs font-semibold text-gold-ink hover:underline">
                Income history →
              </Link>
            </div>
            {incomePayments.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-xs text-muted-foreground">No rental income distributions recorded yet.</p>
                <Button
                  size="sm"
                  variant="outline-gold"
                  className="mt-4"
                  onClick={simulateRent}
                  disabled={payingRent || summary.holdingsCount === 0}
                >
                  Trigger First Simulated Payout
                </Button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {incomePayments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between border-b border-border/40 pb-3 last:border-none last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400/12 text-gold-ink">
                        <TrendingUp className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-semibold sm:text-sm">{p.propertyTitle || "Rental distribution"}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {formatMonthLabel(p.monthKey)} · {p.paidAt.slice(0, 10)}
                        </div>
                      </div>
                    </div>
                    <span className="font-display text-sm font-bold text-emerald-500 dark:text-emerald-400 tab-number">
                      +{format(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recommended */}
        {recommended.length > 0 && (
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Diversify into new cities
              </h2>
              <Link href="/properties" className="text-xs font-semibold text-gold-ink hover:underline">
                Browse all →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <WalletTopUpDialog
        open={topUpOpen}
        onOpenChange={setTopUpOpen}
        walletBalance={summary.walletBalance}
      />
    </div>
  );
}
