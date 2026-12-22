"use client";

import { useMemo, useState } from "react";
import { Calculator, TrendingUp } from "lucide-react";
import type { Property } from "@/types";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/store/use-currency";

export function ReturnsCalculator({ property }: { property: Property }) {
  const { format } = useMoney();
  const [years, setYears] = useState(5);
  const defaultShares = property.fractionalAvailable
    ? Math.min(
        property.availableShares,
        Math.max(property.minShares, Math.round(20000 / property.sharePrice))
      )
    : property.availableShares;
  const [fractionalShares, setFractionalShares] = useState<number>(defaultShares);

  const calc = useMemo(() => {
    function project(shares: number) {
      const initial = shares * property.sharePrice;
      const monthly = (initial * (property.expectedYield / 100)) / 12;
      const totalIncome = monthly * 12 * years;
      const finalValue = initial * Math.pow(1 + property.appreciationRate / 100, years);
      const capitalGain = finalValue - initial;
      return {
        initial,
        monthly,
        annual: monthly * 12,
        totalIncome,
        finalValue,
        capitalGain,
        totalReturn: totalIncome + capitalGain,
        pct: initial > 0 ? (totalReturnRatio(initial, totalIncome, capitalGain)) : 0,
      };
    }
    function totalReturnRatio(initial: number, income: number, capGain: number) {
      return Math.round(((income + capGain) / initial) * 1000) / 10;
    }

    const frac = project(
      Math.max(
        property.fractionalAvailable ? property.minShares : 1,
        Math.min(fractionalShares, Math.max(1, property.availableShares))
      )
    );
    const fullShares = property.availableShares;
    const full = project(fullShares);

    return { frac, full, fullShares };
  }, [fractionalShares, years, property]);

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-ink">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold">Investment Returns Calculator</h2>
            <p className="text-xs text-muted-foreground">
              Compare fractional vs full ownership projected income and appreciation
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-secondary/70 p-1">
          {[1, 3, 5, 10].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYears(y)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                years === y
                  ? "bg-gold-gradient text-navy-950 shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {y} yr{y > 1 ? "s" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Fractional slider */}
      <div className="mt-7 rounded-2xl border border-border bg-background/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-semibold text-muted-foreground">
            Fractional scenario shares
          </label>
          <span className="font-display text-lg font-extrabold text-gold-ink tab-number">
            {fractionalShares.toLocaleString()} shares · {format(calc.frac.initial)}
          </span>
        </div>
        {property.fractionalAvailable ? (
          <>
            <div className="mt-4">
              <Slider
                min={property.minShares}
                max={Math.max(property.minShares, Math.min(property.availableShares, 5000))}
                step={property.sharePrice >= 200 ? 5 : 1}
                value={[Math.min(fractionalShares, 5000)]}
                onValueChange={(v) => setFractionalShares(v[0])}
                aria-label="Fractional shares for calculator"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {[0.01, 0.05, 0.1, 0.25].map((pct) => (
                <Button
                  key={pct}
                  variant="ghost"
                  size="sm"
                  className="h-7 text-[11px]"
                  onClick={() =>
                    setFractionalShares(
                      Math.max(
                        property.minShares,
                        Math.min(property.availableShares, Math.round(property.totalShares * pct))
                      )
                    )
                  }
                >
                  {(pct * 100).toFixed(0)}% stake ({Math.round(property.totalShares * pct).toLocaleString()} sh)
                </Button>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">
            This building is full-ownership only — fractional scenario is locked to minimum full allocation.
          </p>
        )}
      </div>

      {/* Side by side comparison */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[
          {
            title: property.fractionalAvailable ? "Fractional Allocation" : "Full Ownership Only",
            subtitle: `${fractionalShares.toLocaleString()} shares`,
            data: calc.frac,
            accent: false,
          },
          {
            title: "Full Available Block",
            subtitle: `${calc.fullShares.toLocaleString()} shares (all available)`,
            data: calc.full,
            accent: true,
          },
        ].map((col) => (
          <div
            key={col.title}
            className={`rounded-2xl border p-5 ${
              col.accent
                ? "border-gold-400/35 bg-gold-400/[0.06]"
                : "border-border bg-background/30"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">{col.title}</h3>
              <TrendingUp className="h-4 w-4 text-gold-ink" />
            </div>
            <p className="text-[11px] text-muted-foreground">{col.subtitle}</p>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Initial investment</span>
                <span className="font-bold tab-number">{format(col.data.initial)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly rental income</span>
                <span className="font-bold text-emerald-500 dark:text-emerald-400 tab-number">
                  {format(col.data.monthly)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rental income over {years} yr{years > 1 ? "s" : ""}</span>
                <span className="font-semibold tab-number">{format(col.data.totalIncome)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Est. value after {years} yr{years > 1 ? "s" : ""}</span>
                <span className="font-semibold tab-number">{format(col.data.finalValue)}</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-border/60 pt-3">
                <span className="font-semibold">Total projected gain*</span>
                <div className="text-right">
                  <div className="font-display text-lg font-extrabold text-gold-ink tab-number">
                    {format(col.data.totalReturn)}
                  </div>
                  <div className="text-[10px] text-muted-foreground">+{col.data.pct}% cumulative</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        *Illustrative simulation assuming constant {property.expectedYield}% net rental yield and{" "}
        {property.appreciationRate}% annual price appreciation without reinvestment or selling costs. Demo figures only.
      </p>
    </div>
  );
}
