"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Coins,
  Download,
  History,
  Minus,
  Plus,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type {
  HoldingWithDetails,
  IncomePayment,
  PortfolioSummary,
  Property,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AllocationDonut,
  YieldComparisonBar,
} from "@/components/charts/charts";
import { PropertyCard } from "@/components/properties/property-card";
import { WalletTopUpDialog } from "@/components/wallet/top-up-dialog";
import { useMoney } from "@/store/use-currency";
import { useLiveTicks } from "@/hooks/use-live-ticks";
import { formatMonthLabel, formatNumber, valuePerShare } from "@/lib/utils";

export function PortfolioClient({
  summary,
  holdings,
  allocation,
  yieldData,
  incomePayments,
  properties,
}: {
  summary: PortfolioSummary;
  holdings: HoldingWithDetails[];
  allocation: { name: string; value: number; fill: string }[];
  yieldData: { name: string; yield: number; appreciation: number }[];
  incomePayments: IncomePayment[];
  properties: Property[];
}) {
  const { format } = useMoney();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [sellTarget, setSellTarget] = useState<HoldingWithDetails | null>(null);
  const [sellShares, setSellShares] = useState(1);
  const [selling, setSelling] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [payingRent, setPayingRent] = useState(false);

  const live = useLiveTicks(summary.currentValue, holdings.length > 0);

  const filteredHoldings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return holdings;
    return holdings.filter(
      (h) =>
        h.property.title.toLowerCase().includes(q) ||
        h.property.city.toLowerCase().includes(q) ||
        h.property.country.toLowerCase().includes(q)
    );
  }, [holdings, search]);

  const sellProceedsPerShare = sellTarget ? valuePerShare(sellTarget.property) : 0;
  const sellProceeds = sellTarget ? Math.round(sellShares * sellProceedsPerShare) : 0;
  const costOfSold = sellTarget
    ? (sellTarget.holding.amountInvested / sellTarget.holding.shares) * sellShares
    : 0;

  function openSell(h: HoldingWithDetails) {
    setSellTarget(h);
    setSellShares(h.holding.shares);
  }

  async function confirmSell() {
    if (!sellTarget) return;
    setSelling(true);
    try {
      const res = await fetch("/api/investments/sell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: sellTarget.property.id,
          shares: sellShares,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to sell shares");
      toast.success(`Sold ${sellShares.toLocaleString()} shares for ${format(data.proceeds)} — credited to your wallet!`);
      window.dispatchEvent(new Event("py:notifications-updated"));
      setSellTarget(null);
      router.refresh();
    } catch (e: any) {
      toast.error(e.message || "Sale failed");
    } finally {
      setSelling(false);
    }
  }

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
        toast.success(`Monthly rent distributed! +${format(data.totalPaid)} added to your wallet (${data.count} properties).`);
      } else {
        toast.info("Invest in a property first to receive simulated rental payouts.");
      }
      window.dispatchEvent(new Event("py:notifications-updated"));
      router.refresh();
    } catch (e: any) {
      toast.error(e.message || "Distribution failed");
    } finally {
      setPayingRent(false);
    }
  }

  const totalSharesHeld = holdings.reduce((s, h) => s + h.holding.shares, 0);
  const avgMonthlyPayout =
    incomePayments.length > 0
      ? incomePayments.reduce((s, p) => s + p.amount, 0) / Math.min(12, incomePayments.length)
      : summary.projectedMonthlyIncome;

  const unowned = properties.filter(
    (p) => !holdings.some((h) => h.property.id === p.id)
  ).slice(0, 3);

  return (
    <div className="bg-background pb-20 text-foreground">
      <section className="relative overflow-hidden bg-navy-950 pt-10 pb-24 text-white">
        <div className="absolute inset-0 bg-hero-radial opacity-80" />
        <div className="container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="mb-2 text-xs font-semibold text-gold-300">Portfolio Analytics · Demo Mode</div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                My Portfolio
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                Ownership details, income history, allocation analytics and simulated liquidity.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="glass"
                onClick={simulateRent}
                disabled={payingRent || holdings.length === 0}
              >
                <Coins className="mr-1.5 h-4 w-4 text-gold-300" />
                {payingRent ? "Paying out..." : "Simulate Rent Payout"}
              </Button>
              <Button variant="outline-gold" className="bg-navy-950 text-gold-200 hover:bg-navy-900" onClick={() => setTopUpOpen(true)}>
                <Plus className="mr-1 h-4 w-4" /> Top Up Wallet
              </Button>
              <Button asChild>
                <Link href="/properties">Buy More Shares</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container -mt-16 space-y-8">
        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Current Portfolio Value",
              value: format(live.value),
              sub: "Simulated real-time price ticks",
              icon: TrendingUp,
            },
            {
              label: "Capital Invested",
              value: format(summary.totalInvested),
              sub: `${formatNumber(totalSharesHeld)} total shares across ${holdings.length} buildings`,
              icon: Wallet,
            },
            {
              label: "Total Rental Income",
              value: format(summary.totalRentalIncome),
              sub: `~${format(avgMonthlyPayout)} avg monthly distribution`,
              icon: Coins,
            },
            {
              label: "Projected Monthly Income",
              value: format(summary.projectedMonthlyIncome),
              sub: `${summary.averageYield.toFixed(2)}% weighted net yield`,
              icon: TrendingUp,
            },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="glass-card rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">{c.label}</span>
                  <Icon className="h-4 w-4 text-gold-ink" />
                </div>
                <div className="mt-3 font-display text-2xl font-extrabold tab-number">{c.value}</div>
                <p className="mt-1.5 text-xs text-muted-foreground">{c.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Allocation & Yield Charts */}
        {holdings.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <div className="glass-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold">Portfolio Allocation</h2>
              <p className="text-xs text-muted-foreground">Distribution of current market value by asset</p>
              <AllocationDonut
                data={allocation}
                centerValue={format(summary.currentValue, { compact: true })}
                centerLabel="Invested"
                height={240}
              />
              <div className="mt-2 space-y-2">
                {allocation.map((a) => (
                  <div key={a.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: a.fill }} />
                      {a.name}
                    </span>
                    <span className="font-semibold text-muted-foreground">
                      {format(a.value, { compact: true })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold">Yield vs Appreciation Comparison</h2>
              <p className="text-xs text-muted-foreground">
                Compare net rental yield with projected capital appreciation per holding
              </p>
              <div className="mt-6">
                <YieldComparisonBar data={yieldData} height={320} />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-secondary/40 px-4 py-3 text-xs">
                <span className="text-muted-foreground">Total unrealized capital gain</span>
                <span
                  className={`font-bold ${
                    summary.totalGain >= 0 ? "text-emerald-500 dark:text-emerald-400" : "text-red-400"
                  }`}
                >
                  {summary.totalGain >= 0 ? "+" : ""}
                  {format(summary.totalGain)} ({summary.totalGainPct}%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Holdings table */}
        <section className="glass-card overflow-hidden rounded-3xl">
          <div className="flex flex-col justify-between gap-4 border-b border-border/60 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold">Owned Properties & Shares</h2>
              <p className="text-xs text-muted-foreground">
                Sell part or all of your holdings anytime at current simulated valuation.
              </p>
            </div>
            {holdings.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter holdings..."
                  className="h-10 pl-9"
                  aria-label="Filter holdings"
                />
              </div>
            )}
          </div>

          {holdings.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="font-display text-lg font-bold">Your portfolio is ready for its first asset</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Invest from just $50 per share in fractional apartments, or buy a full building outright using your virtual wallet.
              </p>
              <Button asChild className="mt-6">
                <Link href="/properties">Explore Opportunities</Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="bg-secondary/40 text-xs text-muted-foreground">
                  <tr className="border-b border-border">
                    <th className="px-5 py-3.5 text-left font-semibold">Property</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Shares</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Invested</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Current Value</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Monthly Rent</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Return</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHoldings.map((h) => (
                    <tr key={h.holding.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/20">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Link href={`/properties/${h.property.slug}`} className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                            <Image src={h.property.images[0]} alt={h.property.title} fill className="object-cover" sizes="64px" />
                          </Link>
                          <div>
                            <Link href={`/properties/${h.property.slug}`} className="font-semibold hover:text-gold-ink">
                              {h.property.title}
                            </Link>
                            <div className="text-xs text-muted-foreground">
                              {h.property.city} · Yield {h.property.expectedYield}%
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right font-semibold tab-number">
                        {h.holding.shares.toLocaleString()}
                        <div className="text-[11px] font-normal text-muted-foreground">
                          {h.ownershipPct.toFixed(2)}% owned
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right tab-number">{format(h.holding.amountInvested)}</td>
                      <td className="px-4 py-4 text-right font-bold tab-number">{format(h.currentValue)}</td>
                      <td className="px-4 py-4 text-right font-semibold text-emerald-500 dark:text-emerald-400 tab-number">
                        +{format(h.monthlyIncome)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span
                          className={`font-semibold tab-number ${
                            h.gainLoss >= 0 ? "text-emerald-500 dark:text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {h.gainLoss >= 0 ? "+" : ""}
                          {h.gainLossPct}%
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openSell(h)}
                          >
                            Sell
                          </Button>
                          <Button size="sm" variant="outline-gold" asChild>
                            <Link href={`/invest/${h.property.id}`}>Buy More</Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Income History */}
        <section className="glass-card rounded-3xl p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <History className="h-5 w-5 text-gold-ink" />
              <div>
                <h2 className="font-display text-lg font-bold">Rental Income Distribution History</h2>
                <p className="text-xs text-muted-foreground">
                  {incomePayments.length} simulated rent credits · Total {format(summary.totalRentalIncome)}
                </p>
              </div>
            </div>
            <Button size="sm" variant="outline-gold" asChild>
              <a href="/api/documents/download?docId=stmt_rental_income" download>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Download Income Statement PDF
              </a>
            </Button>
          </div>

          {incomePayments.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No rental distributions yet. Click &ldquo;Simulate Rent Payout&rdquo; above to generate your first payout cycle.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="py-3 font-semibold">Period</th>
                    <th className="py-3 font-semibold">Property</th>
                    <th className="py-3 font-semibold">Paid On</th>
                    <th className="py-3 font-semibold">Status</th>
                    <th className="py-3 text-right font-semibold">Net Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {incomePayments.slice(0, 24).map((p) => (
                    <tr key={p.id} className="border-b border-border/40 last:border-0">
                      <td className="py-3 font-semibold">{formatMonthLabel(p.monthKey)}</td>
                      <td className="py-3">
                        {p.propertySlug ? (
                          <Link
                            href={`/properties/${p.propertySlug}`}
                            className="hover:text-gold-ink font-medium"
                          >
                            {p.propertyTitle || "Property"}
                          </Link>
                        ) : (
                          p.propertyTitle || "Property"
                        )}
                      </td>
                      <td className="py-3 text-muted-foreground">{p.paidAt.slice(0, 10)}</td>
                      <td className="py-3">
                        <Badge variant="success" className="text-[10px]">PAID</Badge>
                      </td>
                      <td className="py-3 text-right font-bold text-emerald-500 dark:text-emerald-400 tab-number">
                        +{format(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Discover more */}
        {unowned.length > 0 && (
          <section>
            <h2 className="mb-5 font-display text-xl font-bold">Expand your footprint</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {unowned.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sell Dialog */}
      <Dialog open={Boolean(sellTarget)} onOpenChange={(o) => !o && setSellTarget(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          {sellTarget && (
            <>
              <DialogHeader>
                <Badge variant="outline" className="w-fit mb-2">Simulated Market Sale</Badge>
                <DialogTitle>Sell shares in {sellTarget.property.title}</DialogTitle>
                <DialogDescription>
                  Proceeds are calculated at the current valuation of{" "}
                  <strong className="text-foreground">{format(sellProceedsPerShare)}</strong> per share and paid to your virtual wallet.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <div className="rounded-2xl bg-secondary/40 p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shares you own</span>
                    <span className="font-bold">{sellTarget.holding.shares.toLocaleString()}</span>
                  </div>
                  <div className="mt-2 flex justify-between">
                    <span className="text-muted-foreground">Selected to sell</span>
                    <span className="font-bold text-gold-ink">{sellShares.toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold">Number of shares to sell</Label>
                  <Input
                    type="number"
                    min={1}
                    max={sellTarget.holding.shares}
                    value={sellShares}
                    onChange={(e) =>
                      setSellShares(
                        Math.max(1, Math.min(sellTarget.holding.shares, Math.floor(Number(e.target.value) || 1)))
                      )
                    }
                    className="mt-1.5 h-12 text-lg font-bold"
                  />
                  {sellTarget.holding.shares > 1 && (
                    <div className="mt-3">
                      <Slider
                        min={1}
                        max={sellTarget.holding.shares}
                        step={1}
                        value={[sellShares]}
                        onValueChange={(v) => setSellShares(v[0])}
                        aria-label="Shares to sell"
                      />
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSellShares(Math.max(1, Math.ceil(sellTarget.holding.shares / 4)))}>
                      25%
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setSellShares(Math.max(1, Math.ceil(sellTarget.holding.shares / 2)))}>
                      50%
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setSellShares(sellTarget.holding.shares)}>
                      Sell All
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 border-t border-border pt-4 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Original cost of these shares</span>
                    <span>{format(costOfSold)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Est. capital gain / loss</span>
                    <span className={sellProceeds - costOfSold >= 0 ? "text-emerald-500" : "text-red-400"}>
                      {sellProceeds - costOfSold >= 0 ? "+" : ""}
                      {format(sellProceeds - costOfSold)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Total cash credited</span>
                    <span className="font-display text-gold-ink tab-number">{format(sellProceeds)}</span>
                  </div>
                </div>

                <Button className="w-full" size="lg" disabled={selling || sellShares < 1} onClick={confirmSell}>
                  {selling ? "Selling shares..." : `Confirm Sale · ${format(sellProceeds)}`}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <WalletTopUpDialog
        open={topUpOpen}
        onOpenChange={setTopUpOpen}
        walletBalance={summary.walletBalance}
      />
    </div>
  );
}
