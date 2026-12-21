"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Coins, Info, Minus, PieChart, Plus, ShieldCheck, Wallet } from "lucide-react";
import type { Property } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { CompareButton } from "@/components/compare/compare-button";
import { useMoney } from "@/store/use-currency";
import { fundingPercent } from "@/lib/utils";

export function InvestmentSidebar({
  property,
  walletBalance,
}: {
  property: Property;
  walletBalance?: number;
}) {
  const { format } = useMoney();
  const initialMode = property.fractionalAvailable ? "FRACTIONAL" : "FULL";
  const [mode, setMode] = useState<"FRACTIONAL" | "FULL">(initialMode);
  const [shares, setShares] = useState<number>(
    Math.max(property.minShares, property.minShares * 10)
  );

  const effectiveShares =
    mode === "FULL" ? property.availableShares : Math.max(1, Math.min(shares, property.availableShares));

  const totalCost = effectiveShares * property.sharePrice;
  const ownershipPct = property.totalShares > 0 ? (effectiveShares / property.totalShares) * 100 : 0;
  const monthlyIncome = (totalCost * (property.expectedYield / 100)) / 12;
  const annualIncome = monthlyIncome * 12;
  const funded = fundingPercent(property);
  const soldOut = property.availableShares <= 0;

  const checkoutUrl = `/invest/${property.id}?mode=${mode}&shares=${effectiveShares}`;

  function setClampedShares(n: number) {
    const maxShares = Math.max(1, property.availableShares);
    setShares(Math.max(1, Math.min(Math.round(n || 1), maxShares)));
  }

  return (
    <div className="glass-card rounded-3xl p-6 shadow-gold-soft lg:p-7">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-muted-foreground">Share price</div>
          <div className="font-display text-3xl font-extrabold tab-number">
            {format(property.sharePrice)}
            <span className="ml-1 text-sm font-medium text-muted-foreground">/ share</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-muted-foreground">Target net yield</div>
          <div className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-sm font-extrabold text-emerald-500 dark:text-emerald-400">
            {property.expectedYield}%
          </div>
        </div>
      </div>

      {/* Mode selector */}
      <div className="mt-6">
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "FRACTIONAL" | "FULL")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="FRACTIONAL" disabled={!property.fractionalAvailable}>
              Fractional
            </TabsTrigger>
            <TabsTrigger value="FULL">Full Ownership</TabsTrigger>
          </TabsList>

          <TabsContent value="FRACTIONAL" className="mt-5 space-y-5">
            {property.fractionalAvailable ? (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Min <strong className="text-foreground">{property.minShares} shares</strong>
                  </span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{property.availableShares.toLocaleString()}</strong> available
                  </span>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-muted-foreground">
                    Number of shares
                  </label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Decrease shares"
                      onClick={() => setClampedShares(Math.max(property.minShares, shares - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      value={shares}
                      min={1}
                      max={property.availableShares}
                      onChange={(e) => setClampedShares(Number(e.target.value))}
                      className="h-11 text-center text-lg font-bold tab-number"
                      aria-label="Shares to purchase"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Increase shares"
                      onClick={() => setClampedShares(shares + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {property.availableShares > property.minShares && (
                    <div className="mt-3">
                      <Slider
                        min={property.minShares}
                        max={Math.max(property.minShares, Math.min(property.availableShares, 10000))}
                        step={property.availableShares > 1000 ? 10 : 1}
                        value={[Math.min(shares, 10000)]}
                        onValueChange={(v) => setClampedShares(v[0])}
                        aria-label="Adjust share amount"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: "Min", shares: property.minShares },
                    {
                      label: format(2500, { compact: true }),
                      shares: Math.max(property.minShares, Math.round(2500 / property.sharePrice)),
                    },
                    {
                      label: format(10000, { compact: true }),
                      shares: Math.max(property.minShares, Math.round(10000 / property.sharePrice)),
                    },
                    {
                      label: format(50000, { compact: true }),
                      shares: Math.max(property.minShares, Math.round(50000 / property.sharePrice)),
                    },
                  ].map((chip, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setClampedShares(chip.shares)}
                      className="rounded-lg border border-border bg-background/50 py-1.5 text-[11px] font-bold hover:border-gold-400/50 hover:text-gold-ink transition-colors"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground">
                    <span>{funded}% funded</span>
                    <span>{format(property.price, { compact: true })} total</span>
                  </div>
                  <Progress value={funded} className="h-1.5" />
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-gold-400/10 p-4 text-xs leading-relaxed text-muted-foreground border border-gold-400/20">
                This asset is offered for full ownership only. Switch to the{" "}
                <strong className="text-foreground">Full Ownership</strong> tab above to acquire all{" "}
                {property.availableShares.toLocaleString()} available shares.
              </div>
            )}
          </TabsContent>

          <TabsContent value="FULL" className="mt-5 space-y-4">
            <div className="rounded-2xl border border-gold-400/25 bg-gold-400/[0.07] p-4 text-xs leading-relaxed text-muted-foreground">
              You are acquiring <strong className="text-foreground">{property.availableShares.toLocaleString()} shares</strong> — all remaining shares currently available ({ownershipPct.toFixed(1)}% of total offering). {property.availableShares === property.totalShares ? "This represents 100% full ownership of the building!" : "Shares already sold to other co-investors remain in their holdings."}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Summary breakdown */}
      <div className="mt-6 space-y-2.5 border-t border-border/70 pt-5 text-xs sm:text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shares purchased</span>
          <span className="font-semibold tab-number">{effectiveShares.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Building ownership</span>
          <span className="font-semibold tab-number">{ownershipPct.toFixed(3)}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground flex items-center gap-1">
            <Coins className="h-3.5 w-3.5 text-gold-ink" /> Est. monthly rental income
          </span>
          <span className="font-bold text-emerald-500 dark:text-emerald-400 tab-number">
            {format(monthlyIncome, { decimals: 0 })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Est. annual rental income</span>
          <span className="font-semibold tab-number">{format(annualIncome)}</span>
        </div>
        <div className="flex items-baseline justify-between border-t border-border/60 pt-3">
          <span className="font-semibold">Total investment</span>
          <span className="font-display text-2xl font-extrabold tab-number">{format(totalCost)}</span>
        </div>
      </div>

      {walletBalance !== undefined && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-secondary/60 px-3.5 py-2.5 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Wallet className="h-3.5 w-3.5" /> Virtual wallet
          </span>
          <span className="font-bold tab-number">{format(walletBalance)}</span>
        </div>
      )}

      <div className="mt-5 space-y-2.5">
        {soldOut ? (
          <Button className="w-full h-12" disabled>
            Fully Funded
          </Button>
        ) : (
          <Button asChild size="lg" className="w-full h-12 text-base">
            <Link href={checkoutUrl}>
              Invest Now <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <WishlistButton propertyId={property.id} variant="outline" showLabel />
          <CompareButton propertyId={property.id} size="default" className="w-full" />
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-ink" />
        <span>
          Demo Mode: purchases use virtual USD ledger funds. If your wallet is short, a one-click virtual top-up opens during checkout.
        </span>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2 text-[11px] font-medium text-emerald-500 dark:text-emerald-400">
        <ShieldCheck className="h-3.5 w-3.5" /> SPV shareholding model · Transparent financials
      </div>
    </div>
  );
}
