"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Coins,
  FileCheck2,
  Info,
  Layers,
  Loader2,
  Lock,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { Property } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { WalletTopUpDialog } from "@/components/wallet/top-up-dialog";
import { useMoney } from "@/store/use-currency";
import { fundingPercent, PROPERTY_TYPE_LABELS } from "@/lib/utils";

const checkoutSchema = z.object({
  mode: z.enum(["FRACTIONAL", "FULL"]),
  shares: z.number().int().min(1, "Choose at least 1 share"),
  confirmDemo: z
    .boolean()
    .refine((v) => v === true, "Please confirm you understand this is a simulated investment"),
  confirmDocs: z
    .boolean()
    .refine((v) => v === true, "Please confirm you reviewed the property overview"),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export function CheckoutClient({
  property,
  initialWallet,
  initialMode,
  initialShares,
}: {
  property: Property;
  initialWallet: number;
  initialMode: "FRACTIONAL" | "FULL";
  initialShares: number;
}) {
  const router = useRouter();
  const { update } = useSession();
  const { format, currency } = useMoney();

  const [wallet, setWallet] = useState(initialWallet);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [suggestedTopUp, setSuggestedTopUp] = useState<number | undefined>(undefined);
  const resumeRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setWallet(initialWallet);
  }, [initialWallet]);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      mode: initialMode,
      shares: initialShares,
      confirmDemo: false,
      confirmDocs: false,
    },
    mode: "onTouched",
  });

  const mode = watch("mode");
  const shares = watch("shares");

  const maxShares = Math.max(1, property.availableShares);
  const effectiveMode: "FRACTIONAL" | "FULL" = property.fractionalAvailable ? mode : "FULL";
  const effectiveShares =
    effectiveMode === "FULL"
      ? property.availableShares
      : Math.max(property.minShares, Math.min(shares || property.minShares, maxShares));

  const totalCost = effectiveShares * property.sharePrice;
  const ownershipPct = (effectiveShares / property.totalShares) * 100;
  const monthlyIncome = (totalCost * (property.expectedYield / 100)) / 12;
  const annualIncome = monthlyIncome * 12;
  const walletAfter = wallet - totalCost;
  const shortfall = Math.max(0, totalCost - wallet);
  const insufficient = wallet < totalCost - 0.01;
  const soldOut = property.availableShares <= 0;

  async function executeBuy() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          mode: effectiveMode,
          shares: effectiveMode === "FRACTIONAL" ? effectiveShares : undefined,
          confirmDemo: true,
          confirmDocs: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "INSUFFICIENT_WALLET") {
          setSuggestedTopUp(totalCost);
          setTopUpOpen(true);
          toast.error("Insufficient virtual wallet balance — top up below to continue.");
        } else {
          throw new Error(data.error || "Investment could not be completed");
        }
        return false;
      }

      try {
        sessionStorage.setItem(`py-order-${data.orderId}`, JSON.stringify(data));
        sessionStorage.setItem("py-last-order-id", data.orderId);
      } catch {}

      window.dispatchEvent(new Event("py:notifications-updated"));
      toast.success("Investment confirmed! Allocating your shares...");
      await update();
      router.push(`/invest/confirmation/${data.orderId}`);
      router.refresh();
      return true;
    } catch (err: any) {
      toast.error(err.message || "Something went wrong during checkout");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(values: CheckoutValues) {
    if (soldOut) {
      toast.error("This property is fully funded");
      return;
    }
    if (insufficient) {
      setSuggestedTopUp(shortfall > 0 ? shortfall : totalCost - wallet + 1000);
      resumeRef.current = true;
      setTopUpOpen(true);
      toast.info("Opening wallet top-up — we'll complete your investment right after.");
      return;
    }
    executeBuy();
  }

  function handlePrimaryClick(e: React.FormEvent) {
    handleSubmit(onSubmit)(e);
  }

  const fundedPct = fundingPercent(property);
  const fiveYearRent = annualIncome * 5;
  const fiveYearCapitalValue = totalCost * Math.pow(1 + property.appreciationRate / 100, 5);

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      {/* Demo banner */}
      <div className="border-b border-gold-400/20 bg-navy-950 py-3 text-white">
        <div className="container flex flex-wrap items-center justify-center gap-2 text-center text-xs font-medium text-gold-100 sm:text-sm">
          <ShieldCheck className="h-4 w-4 text-gold-300" />
          Demo Mode Checkout — You are investing virtual wallet funds. No real money or card payment is involved.
        </div>
      </div>

      <div className="container pt-8">
        <Link
          href={`/properties/${property.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {property.title}
        </Link>

        <div className="mt-5 mb-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Investment Checkout
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review your allocation, estimate rental returns and confirm your simulated order.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_420px]">
          {/* Left form column */}
          <form onSubmit={handlePrimaryClick} className="space-y-6">
            {/* Property summary card */}
            <div className="glass-card flex flex-col gap-5 rounded-3xl p-5 sm:flex-row sm:items-center">
              <Link href={`/properties/${property.slug}`} className="relative h-32 w-full sm:w-44 shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src={property.images[0]}
                  alt={property.title}
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </Link>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gold-ink">
                  <Building2 className="h-3.5 w-3.5" /> {property.city}, {property.country} ·{" "}
                  {PROPERTY_TYPE_LABELS[property.type]}
                </div>
                <Link href={`/properties/${property.slug}`}>
                  <h2 className="mt-1 font-display text-xl font-bold hover:text-gold-ink">
                    {property.title}
                  </h2>
                </Link>
                <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{property.tagline}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-semibold">
                  <span>
                    Yield:{" "}
                    <span className="text-emerald-500 dark:text-emerald-400">{property.expectedYield}%</span>
                  </span>
                  <span>
                    Share price:{" "}
                    <span className="text-foreground">{format(property.sharePrice)}</span>
                  </span>
                  {property.fractionalAvailable && (
                    <span>
                      Fractional min:{" "}
                      <span className="text-foreground">{property.minShares} shares</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Step 1: Mode */}
            <div className="glass-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-gradient text-xs font-extrabold text-navy-950">1</span>
                <h2 className="font-display text-lg font-bold">Choose ownership mode</h2>
              </div>

              {property.fractionalAvailable ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      id: "FRACTIONAL" as const,
                      title: "Fractional Shares",
                      subtitle: `Buy as few as ${property.minShares} share${property.minShares > 1 ? "s" : ""}`,
                      icon: Layers,
                    },
                    {
                      id: "FULL" as const,
                      title: "Full Ownership Block",
                      subtitle: `Acquire all ${property.availableShares.toLocaleString()} remaining shares`,
                      icon: Building2,
                    },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setValue("mode", opt.id, { shouldValidate: true })}
                        className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? "border-gold-400/60 bg-gold-400/10 shadow-gold-soft"
                            : "border-border bg-background/40 hover:border-gold-400/30"
                        }`}
                      >
                        <Icon className={`mt-0.5 h-5 w-5 ${active ? "text-gold-ink" : "text-muted-foreground"}`} />
                        <div>
                          <div className="font-display text-sm font-bold">{opt.title}</div>
                          <div className="mt-1 text-xs text-muted-foreground">{opt.subtitle}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-gold-400/30 bg-gold-400/10 p-4 text-xs sm:text-sm">
                  <strong>Full Ownership Only:</strong> This property is exclusively offered as a full-ownership block. Your order acquires{" "}
                  <strong>all {property.availableShares.toLocaleString()} available shares</strong> ({((property.availableShares / property.totalShares) * 100).toFixed(1)}% of total offering).
                </div>
              )}

              {/* Shares control */}
              {effectiveMode === "FRACTIONAL" ? (
                <div className="mt-6 rounded-2xl border border-border bg-background/40 p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      Shares available: <strong className="text-foreground">{property.availableShares.toLocaleString()}</strong>
                    </span>
                    <span>Funding progress: {fundedPct}%</span>
                  </div>
                  <Progress value={fundedPct} className="mt-2 h-1.5" />

                  <div className="mt-5">
                    <Label className="text-xs font-bold">Number of shares</Label>
                    <div className="mt-2 flex items-center gap-3">
                      <Input
                        type="number"
                        value={shares}
                        min={property.minShares}
                        max={maxShares}
                        onChange={(e) => {
                          const v = Math.floor(Number(e.target.value) || 1);
                          setValue("shares", Math.min(maxShares, Math.max(1, v)), { shouldValidate: true });
                        }}
                        className="h-14 max-w-[200px] text-xl font-extrabold tab-number"
                        aria-label="Number of shares to buy"
                      />
                      <div className="text-sm text-muted-foreground">
                        × {format(property.sharePrice)} ={" "}
                        <strong className="text-base text-foreground">{format(effectiveShares * property.sharePrice)}</strong>
                      </div>
                    </div>
                    {errors.shares && (
                      <p className="mt-1.5 text-xs text-destructive">{errors.shares.message}</p>
                    )}
                    {shares < property.minShares && (
                      <p className="mt-1.5 text-xs font-medium text-amber-500">
                        Minimum fractional order is {property.minShares} shares ({format(property.minShares * property.sharePrice)}).
                      </p>
                    )}

                    <div className="mt-5">
                      <Slider
                        min={property.minShares}
                        max={maxShares}
                        step={maxShares > 2000 ? 10 : 1}
                        value={[Math.min(effectiveShares, maxShares)]}
                        onValueChange={(v) => setValue("shares", v[0], { shouldValidate: true })}
                        aria-label="Shares slider"
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {[
                        { label: `Min (${property.minShares})`, s: property.minShares },
                        { label: `${format(5000, { compact: true })}`, s: Math.round(5000 / property.sharePrice) },
                        { label: `${format(15000, { compact: true })}`, s: Math.round(15000 / property.sharePrice) },
                        { label: `${format(50000, { compact: true })}`, s: Math.round(50000 / property.sharePrice) },
                      ].map((b) => (
                        <Button
                          key={b.label}
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setValue(
                              "shares",
                              Math.min(maxShares, Math.max(property.minShares, b.s)),
                              { shouldValidate: true }
                            )
                          }
                        >
                          {b.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-border bg-background/40 p-5 space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shares in this full block</span>
                    <span className="font-bold">{property.availableShares.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Share price</span>
                    <span className="font-bold">{format(property.sharePrice)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3">
                    <span className="font-semibold">Full block purchase total</span>
                    <span className="font-display text-lg font-extrabold text-gold-ink">
                      {format(totalCost)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Income Projections */}
            <div className="glass-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 text-gold-ink" />
                  <h2 className="font-display text-lg font-bold">Projected Rental Income</h2>
                </div>
                <Badge variant="success">{property.expectedYield}% net yield</Badge>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Est. monthly rent", value: format(monthlyIncome), accent: true },
                  { label: "Est. annual rent", value: format(annualIncome) },
                  { label: "Your ownership", value: `${ownershipPct.toFixed(3)}%` },
                  { label: "Proj. appreciation", value: `+${property.appreciationRate}%/yr` },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl bg-secondary/50 p-3.5">
                    <div className="text-[11px] text-muted-foreground">{s.label}</div>
                    <div
                      className={`mt-1 font-display text-base font-extrabold tab-number sm:text-lg ${
                        s.accent ? "text-emerald-500 dark:text-emerald-400" : ""
                      }`}
                    >
                      {s.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl bg-secondary/30 px-4 py-3 text-xs text-muted-foreground flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" />
                <span>
                  Over 5 years, this allocation could generate ~<strong className="text-foreground">{format(fiveYearRent)}</strong> in cumulative rent and reach an estimated value of <strong className="text-foreground">{format(fiveYearCapitalValue)}</strong> (uncompounded illustration, Demo Mode).
                </span>
              </div>
            </div>

            {/* Wallet & Confirmations */}
            <div className="glass-card rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-gradient text-xs font-extrabold text-navy-950">2</span>
                  <h2 className="font-display text-lg font-bold">Payment Method · Virtual Wallet</h2>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline-gold"
                  onClick={() => {
                    resumeRef.current = false;
                    setSuggestedTopUp(undefined);
                    setTopUpOpen(true);
                  }}
                >
                  <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> Top Up Virtual Wallet
                </Button>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  insufficient
                    ? "border-amber-400/40 bg-amber-400/10"
                    : "border-emerald-400/30 bg-emerald-500/[0.07]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <Wallet className="h-4 w-4 text-gold-ink" /> Available virtual balance
                  </span>
                  <span className="font-display text-xl font-extrabold tab-number">
                    {format(wallet)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {insufficient ? "Additional funds needed" : "Balance remaining after order"}
                  </span>
                  <span
                    className={`font-bold tab-number ${
                      insufficient ? "text-amber-500" : "text-emerald-500 dark:text-emerald-400"
                    }`}
                  >
                    {insufficient ? `−${format(shortfall)}` : format(walletAfter)}
                  </span>
                </div>
              </div>

              <div className="space-y-4 pt-1">
                <div className="flex items-start gap-3">
                  <Controller
                    control={control}
                    name="confirmDocs"
                    render={({ field }) => (
                      <Checkbox
                        id="confirmDocs"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="mt-0.5"
                      />
                    )}
                  />
                  <Label htmlFor="confirmDocs" className="cursor-pointer text-xs font-normal leading-relaxed text-muted-foreground sm:text-sm">
                    I have reviewed the{" "}
                    <Link href={`/properties/${property.slug}`} className="font-semibold text-gold-ink hover:underline">
                      property overview &amp; financial documents
                    </Link>{" "}
                    and understand the underlying yield and appreciation assumptions.
                  </Label>
                </div>
                {errors.confirmDocs && (
                  <p className="pl-8 text-xs text-destructive">{errors.confirmDocs.message}</p>
                )}

                <div className="flex items-start gap-3">
                  <Controller
                    control={control}
                    name="confirmDemo"
                    render={({ field }) => (
                      <Checkbox
                        id="confirmDemo"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="mt-0.5"
                      />
                    )}
                  />
                  <Label htmlFor="confirmDemo" className="cursor-pointer text-xs font-normal leading-relaxed text-muted-foreground sm:text-sm">
                    <strong className="text-foreground">Demo Mode confirmation:</strong> I understand this purchase is 100% simulated, uses virtual funds and involves no real money, securities or guaranteed returns.
                  </Label>
                </div>
                {errors.confirmDemo && (
                  <p className="pl-8 text-xs text-destructive">{errors.confirmDemo.message}</p>
                )}
              </div>
            </div>
          </form>

          {/* Right Order Summary */}
          <aside className="lg:sticky lg:top-32">
            <div className="glass-card rounded-3xl p-6 shadow-gold-soft">
              <h2 className="font-display text-lg font-bold">Order Summary</h2>
              <div className="mt-5 space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property</span>
                  <span className="font-semibold text-right max-w-[60%]">{property.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mode</span>
                  <Badge variant="secondary">
                    {effectiveMode === "FULL" ? "Full Block" : "Fractional Shares"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shares</span>
                  <span className="font-semibold tab-number">{effectiveShares.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price per share</span>
                  <span className="font-semibold tab-number">{format(property.sharePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Transaction fee</span>
                  <span className="font-semibold text-emerald-500 dark:text-emerald-400">Free in Demo</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-border pt-4">
                  <span className="font-bold">Total due (virtual)</span>
                  <div className="text-right">
                    <div className="font-display text-2xl font-extrabold text-gold-ink tab-number">
                      {format(totalCost)}
                    </div>
                    {currency !== "USD" && (
                      <div className="text-[10px] text-muted-foreground">
                        ${totalCost.toLocaleString()} USD ledger
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-emerald-500/[0.07] border border-emerald-500/20 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-300">
                    <TrendingUp className="h-3.5 w-3.5" /> Monthly payout estimate
                  </span>
                  <span className="font-bold text-emerald-500 dark:text-emerald-300 tab-number">
                    +{format(monthlyIncome)}
                  </span>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                className="mt-5 h-14 w-full text-base"
                disabled={submitting || soldOut}
                onClick={() => {
                  handleSubmit(onSubmit)();
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing Order...
                  </>
                ) : soldOut ? (
                  "Fully Funded — Sold Out"
                ) : insufficient ? (
                  <>
                    <PlusCircle className="mr-2 h-5 w-5" /> Top Up &amp; Complete Order
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" /> Confirm Investment
                  </>
                )}
              </Button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-ink" /> Instant simulated settlement · PDF &amp; email receipt
              </p>

              <div className="mt-5 space-y-2.5 border-t border-border/60 pt-5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Shares added instantly to Portfolio
                </div>
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-emerald-500" /> Rent eligible on next simulated payout
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-emerald-500" /> Confirmation logged in Email Inbox
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <WalletTopUpDialog
        open={topUpOpen}
        onOpenChange={(o) => {
          setTopUpOpen(o);
          if (!o) resumeRef.current = false;
        }}
        walletBalance={wallet}
        suggestedAmountUSD={suggestedTopUp}
        onSuccess={(newBalance) => {
          setWallet(newBalance);
          if (resumeRef.current) {
            resumeRef.current = false;
            setTimeout(() => {
              executeBuy();
            }, 150);
          }
        }}
      />
    </div>
  );
}
