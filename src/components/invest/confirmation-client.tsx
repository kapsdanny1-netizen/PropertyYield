"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Coins,
  FileText,
  LayoutDashboard,
  MailCheck,
  PartyPopper,
  PieChart,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { Property, Transaction } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMoney } from "@/store/use-currency";
import { formatDate } from "@/lib/utils";

export function ConfirmationClient({
  transaction,
  property,
  holdingsSharesForAsset,
  walletBalance,
}: {
  transaction: Transaction;
  property: Property | null;
  holdingsSharesForAsset: number;
  walletBalance: number;
}) {
  const { format } = useMoney();
  const shares = transaction.shares ?? 0;
  const sharePrice = property?.sharePrice ?? (shares ? transaction.amount / shares : transaction.amount);
  const expectedYield = property?.expectedYield ?? 8;
  const monthlyIncome = (transaction.amount * (expectedYield / 100)) / 12;
  const annualIncome = monthlyIncome * 12;
  const isFull = Boolean(property && shares >= property.availableShares + 100000) || transaction.description.includes("Full block");
  void isFull;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background py-12 sm:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-navy-950" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-hero-radial opacity-80" />

      <div className="container relative max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-center text-white"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300 ring-8 ring-emerald-400/10"
          >
            <CheckCircle2 className="h-11 w-11" />
          </motion.div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-200 backdrop-blur">
            <PartyPopper className="h-3.5 w-3.5 text-gold-300" /> Demo Mode · Simulated Purchase Complete
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Congratulations — you&apos;re a co-owner!
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300 sm:text-base">
            Your simulated order has settled instantly. Your shares have been added to your portfolio and your confirmation email has been logged.
          </p>
        </motion.div>

        {/* Receipt card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mt-10 overflow-hidden rounded-[2rem] border border-border bg-card shadow-glass"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-6 py-4 text-xs">
            <span className="font-semibold">
              Order Reference: <span className="font-mono text-gold-ink">{transaction.reference}</span>
            </span>
            <Badge variant="success">COMPLETED · {formatDate(transaction.createdAt)}</Badge>
          </div>

          {property && (
            <div className="flex flex-col gap-5 border-b border-border p-6 sm:flex-row sm:items-center">
              <div className="relative h-28 w-full sm:w-40 shrink-0 overflow-hidden rounded-2xl">
                <Image src={property.images[0]} alt={property.title} fill className="object-cover" sizes="180px" />
              </div>
              <div>
                <div className="text-xs font-semibold text-gold-ink">
                  {property.city}, {property.country}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold">{property.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{property.address}</p>
                <Link
                  href={`/properties/${property.slug}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-ink hover:underline"
                >
                  View property page <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-4 sm:gap-4">
            <div>
              <div className="text-xs text-muted-foreground">Shares bought</div>
              <div className="mt-1 font-display text-xl font-extrabold tab-number">
                {shares.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Amount invested</div>
              <div className="mt-1 font-display text-xl font-extrabold tab-number">
                {format(transaction.amount)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Share price</div>
              <div className="mt-1 font-display text-xl font-extrabold tab-number">
                {format(sharePrice)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Total shares you hold</div>
              <div className="mt-1 font-display text-xl font-extrabold text-gold-ink tab-number">
                {holdingsSharesForAsset.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="mx-6 mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                <Coins className="h-4 w-4" /> Expected monthly rental income
              </span>
              <span className="font-display text-xl font-extrabold text-emerald-500 dark:text-emerald-300 tab-number">
                +{format(monthlyIncome)}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>Expected annual income: {format(annualIncome)}</span>
              <span>Asset net yield: {expectedYield}%</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border bg-secondary/30 px-6 py-4 text-xs sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Wallet className="h-4 w-4 text-gold-ink" /> Remaining virtual wallet balance
            </span>
            <span className="font-display text-lg font-bold tab-number">{format(walletBalance)}</span>
          </div>
        </motion.div>

        {/* Action cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Link href="/portfolio" className="glass-card group rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-gold-400/40">
            <PieChart className="h-6 w-6 text-gold-ink" />
            <h3 className="mt-3 font-display text-sm font-bold">View Portfolio</h3>
            <p className="mt-1 text-xs text-muted-foreground">See your shares &amp; live value ticks</p>
          </Link>
          <Link href="/notifications" className="glass-card group rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-gold-400/40">
            <MailCheck className="h-6 w-6 text-gold-ink" />
            <h3 className="mt-3 font-display text-sm font-bold">Confirmation Email</h3>
            <p className="mt-1 text-xs text-muted-foreground">Read it in your simulated inbox</p>
          </Link>
          <Link href={`/documents`} className="glass-card group rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-gold-400/40">
            <FileText className="h-6 w-6 text-gold-ink" />
            <h3 className="mt-3 font-display text-sm font-bold">Download Statements</h3>
            <p className="mt-1 text-xs text-muted-foreground">Updated portfolio PDF statements</p>
          </Link>
        </div>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/dashboard">
              <LayoutDashboard className="mr-2 h-4 w-4" /> Go to Dashboard
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline-gold">
            <Link href="/properties">
              Explore More Properties <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Bell className="h-3.5 w-3.5 text-gold-ink" /> Reminder: all investments on PropertyYield are simulated in Demo Mode.
        </p>
      </div>
    </div>
  );
}
