"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Coins, Loader2, PlusCircle, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCurrencyStore } from "@/store/use-currency";
import { CURRENCIES, convertFromUSD, formatCurrency } from "@/lib/currency";
import type { CurrencyCode } from "@/types";
import { cn } from "@/lib/utils";

export function WalletTopUpDialog({
  open,
  onOpenChange,
  walletBalance,
  suggestedAmountUSD,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  walletBalance?: number;
  suggestedAmountUSD?: number;
  onSuccess?: (newBalance: number) => void;
}) {
  const currency = useCurrencyStore((s) => s.currency);
  const meta = CURRENCIES[currency];
  const { update } = useSession();
  const router = useRouter();

  const [localAmount, setLocalAmount] = useState<number>(50000);
  const [loading, setLoading] = useState(false);

  const defaultUSD =
    suggestedAmountUSD && suggestedAmountUSD > 0
      ? Math.ceil(suggestedAmountUSD / 1000) * 1000
      : 50000;

  useEffect(() => {
    if (open) {
      setLocalAmount(Math.ceil(convertFromUSD(defaultUSD, currency)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultUSD, currency]);

  const usdEquivalent =
    currency === "USD" ? localAmount : localAmount / meta.rateFromUSD;

  const presetsUSD = [
    Math.max(1000, Math.ceil(convertFromUSD(10000, currency) / 1000) * 1000),
    Math.max(5000, Math.ceil(convertFromUSD(50000, currency) / 10000) * 10000),
    Math.max(10000, Math.ceil(convertFromUSD(100000, currency) / 10000) * 10000),
  ];
  // Make presets clean in local currency
  const cleanPresets = Array.from(
    new Set(
      [10000, 50000, 100000, 250000].map((u) =>
        Math.ceil(convertFromUSD(u, currency) / (currency === "NGN" ? 100000 : 100)) *
        (currency === "NGN" ? 100000 : 100)
      )
    )
  );
  void presetsUSD;

  async function handleTopUp(amountOverride?: number) {
    const amount = amountOverride !== undefined ? amountOverride : localAmount;
    if (!amount || amount <= 0) {
      toast.error("Enter a positive amount to add to your virtual wallet");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, currency }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not top up virtual wallet");
      }
      toast.success(
        `Added ${formatCurrency(data.transaction.amount, "USD")} in virtual funds!`
      );
      window.dispatchEvent(new Event("py:notifications-updated"));
      await update();
      router.refresh();
      onSuccess?.(data.walletBalance);
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || "Top-up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border-border/80 bg-card">
        <DialogHeader>
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400/15 text-gold-ink">
              <Wallet className="h-5 w-5" />
            </span>
            <Badge variant="secondary">Demo Virtual Wallet</Badge>
          </div>
          <DialogTitle className="text-xl">Top up your virtual wallet</DialogTitle>
          <DialogDescription>
            Add simulated funds instantly. No cards, bank transfers or real money involved.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border border-border bg-secondary/40 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Current virtual balance</span>
            <span className="font-semibold text-foreground">
              {walletBalance !== undefined
                ? formatCurrency(walletBalance, currency as CurrencyCode)
                : "—"}
            </span>
          </div>
          {suggestedAmountUSD !== undefined && suggestedAmountUSD > 0 && (
            <div className="mt-2 text-xs text-gold-ink">
              Suggested top-up to complete this order:{" "}
              <span className="font-bold">{formatCurrency(defaultUSD, currency)}</span>
            </div>
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground">
            Amount in {meta.code} ({meta.symbol})
          </label>
          <div className="relative mt-1.5">
            <Coins className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-ink" />
            <Input
              type="number"
              min={1}
              step={currency === "NGN" ? 10000 : 100}
              value={localAmount || ""}
              onChange={(e) => setLocalAmount(Number(e.target.value))}
              className="h-12 pl-9 text-base font-bold tab-number"
              placeholder={`Enter amount in ${meta.code}`}
            />
          </div>
          {currency !== "USD" && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              ≈{" "}
              <span className="font-semibold text-foreground">
                ${Math.round(usdEquivalent).toLocaleString()} USD
              </span>{" "}
              credited to your USD ledger (indicative FX {meta.rateFromUSD})
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold text-muted-foreground">Quick amounts ({meta.code})</div>
          <div className="grid grid-cols-4 gap-2">
            {cleanPresets.slice(0, 4).map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setLocalAmount(amt)}
                className={cn(
                  "rounded-xl border py-2 text-xs font-bold transition-all",
                  localAmount === amt
                    ? "border-gold-400 bg-gold-400/15 text-gold-ink"
                    : "border-border bg-secondary/40 text-foreground hover:border-gold-400/40"
                )}
              >
                {amt >= 1_000_000
                  ? `${(amt / 1_000_000).toFixed(amt % 1_000_000 === 0 ? 0 : 1)}M`
                  : `${Math.round(amt / 1000)}K`}
              </button>
            ))}
          </div>
        </div>

        <Button
          type="button"
          size="lg"
          className="mt-1 w-full"
          onClick={() => handleTopUp()}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding funds...
            </>
          ) : (
            <>
              <PlusCircle className="mr-2 h-4 w-4" /> Add{" "}
              {formatCurrency(usdEquivalent, currency)} Virtual Funds
            </>
          )}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Simulated ledger credit · Demo Mode only
        </p>
      </DialogContent>
    </Dialog>
  );
}
