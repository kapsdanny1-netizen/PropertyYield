"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
  Check,
  Wallet,
} from "lucide-react";
import type { Property } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { PropertyCard } from "@/components/properties/property-card";
import { useMoney } from "@/store/use-currency";
import { cn } from "@/lib/utils";
import { useRef } from "react";

const TABS = [
  { id: "ALL", label: "All Opportunities" },
  { id: "HIGH_YIELD", label: "High Yield 8%+" },
  { id: "RESIDENTIAL", label: "Homes & Penthouses" },
  { id: "COMMERCIAL", label: "Commercial" },
];

export function FeaturedPropertiesSection({ properties }: { properties: Property[] }) {
  const [tab, setTab] = useState("ALL");

  const filtered = properties.filter((p) => {
    if (tab === "HIGH_YIELD") return p.expectedYield >= 8;
    if (tab === "RESIDENTIAL") return ["PENTHOUSE", "VILLA", "TOWNHOUSE"].includes(p.type);
    if (tab === "COMMERCIAL") return p.type === "COMMERCIAL";
    return true;
  });

  const shown = filtered.slice(0, 6);

  return (
    <div>
      <div className="mb-9 flex flex-wrap items-center justify-center gap-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "relative rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm",
                active
                  ? "bg-gold-gradient text-navy-950 shadow-gold"
                  : "bg-secondary/80 text-muted-foreground hover:text-foreground border border-border/60"
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.32 }}
            >
              <PropertyCard property={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {shown.length === 0 && (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No properties match this category right now.
        </p>
      )}
    </div>
  );
}

export function AnimatedStat({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  label,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-30px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1300;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <div ref={ref} className="text-center sm:text-left">
      <div className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl tab-number">
        {prefix}
        {display.toFixed(decimals)}
        <span className="text-gold-300">{suffix}</span>
      </div>
      <div className="mt-1 text-xs font-medium text-slate-300/85 sm:text-sm">{label}</div>
    </div>
  );
}

export function HeroPortfolioCard({ featured }: { featured: Property[] }) {
  const { format } = useMoney();
  const [tickOffset, setTickOffset] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTickOffset((prev) => prev + (Math.random() * 42 - 14));
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const baseValue = 382450;
  const items = featured.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-md"
    >
      {/* Floating payout chip */}
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        className="absolute -left-4 -top-6 z-20 hidden items-center gap-2.5 rounded-2xl border border-emerald-400/30 bg-[#071a15]/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl sm:flex"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
          <Wallet className="h-4 w-4" />
        </div>
        <div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-200/80">
            Simulated payout received
          </div>
          <div className="text-sm font-bold text-white">+{format(1946)} credited</div>
        </div>
      </motion.div>

      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.07] p-6 text-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
        <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Portfolio Snapshot (Demo)</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Simulated Live
            </span>
          </div>

          <div className="mt-4 font-display text-4xl font-extrabold tracking-tight tab-number">
            {format(baseValue + tickOffset)}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
              <TrendingUp className="h-3.5 w-3.5" /> +14.8%
            </span>
            <span className="text-slate-400">projected total return · 4 assets</span>
          </div>

          {/* Sparkline */}
          <div className="mt-5 h-24 w-full">
            <svg viewBox="0 0 360 100" className="h-full w-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EDB04A" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#EDB04A" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 84 C 35 78, 50 88, 80 70 S 130 48, 165 56 S 215 26, 255 34 S 315 14, 360 10 L360 100 L0 100 Z"
                fill="url(#heroSpark)"
              />
              <path
                d="M0 84 C 35 78, 50 88, 80 70 S 130 48, 165 56 S 215 26, 255 34 S 315 14, 360 10"
                fill="none"
                stroke="#EDB04A"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
            {items.map((p) => (
              <Link
                key={p.id}
                href={`/properties/${p.slug}`}
                className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5 transition-colors hover:bg-white/[0.1]"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-9 w-9 overflow-hidden rounded-lg shrink-0">
                    <Image src={p.images[0]} alt={p.title} fill className="object-cover" sizes="36px" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white line-clamp-1">{p.title}</div>
                    <div className="text-[11px] text-slate-400">{p.city}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-emerald-300">{p.expectedYield}%</div>
                  <div className="text-[10px] text-slate-400">net yield</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function MiniYieldCalculator({ properties }: { properties: Property[] }) {
  const { format } = useMoney();
  const [amount, setAmount] = useState(25000);
  const [strategy, setStrategy] = useState<"balanced" | "income" | "growth">("balanced");

  const avgYield =
    properties.reduce((s, p) => s + p.expectedYield, 0) / (properties.length || 1);
  const yieldMap = {
    balanced: Number((avgYield - 0.4).toFixed(1)) || 7.4,
    income: 10.4,
    growth: 8.4,
  };
  const selectedYield = yieldMap[strategy];
  const yearly = amount * (selectedYield / 100);
  const monthly = yearly / 12;
  const fiveYearIncome = yearly * 5;
  const appreciationBonus = strategy === "growth" ? 6.8 : strategy === "income" ? 5.4 : 6.0;
  const projectedTotal = amount * Math.pow(1 + appreciationBonus / 100, 5) + fiveYearIncome;

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="default" className="mb-2">
            <Sparkles className="h-3 w-3" /> Interactive calculator
          </Badge>
          <h3 className="font-display text-xl font-bold">Model your rental income</h3>
        </div>
        <div className="rounded-xl bg-gold-400/10 px-3 py-1.5 text-xs font-bold text-gold-ink">
          {selectedYield}% target yield
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          { id: "balanced" as const, label: "Balanced", sub: `${yieldMap.balanced}% yield` },
          { id: "income" as const, label: "High Income", sub: `${yieldMap.income}% yield` },
          { id: "growth" as const, label: "Growth Tilt", sub: "Higher capital gain" },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStrategy(s.id)}
            className={cn(
              "rounded-xl border px-2.5 py-2.5 text-left transition-all",
              strategy === s.id
                ? "border-gold-400/60 bg-gold-400/15 text-foreground"
                : "border-border bg-background/40 text-muted-foreground hover:border-gold-400/30"
            )}
          >
            <div className="text-xs font-bold">{s.label}</div>
            <div className="text-[10px] opacity-80 mt-0.5">{s.sub}</div>
          </button>
        ))}
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-sm font-medium text-muted-foreground">Investment amount</label>
          <span className="font-display text-2xl font-extrabold tab-number text-foreground">
            {format(amount)}
          </span>
        </div>
        <Slider
          min={500}
          max={250000}
          step={500}
          value={[amount]}
          onValueChange={(v) => setAmount(v[0])}
          aria-label="Investment amount"
        />
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>{format(500)}</span>
          <span>{format(125000, { compact: true })}</span>
          <span>{format(250000, { compact: true })}</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
          <div className="text-xs text-muted-foreground">Estimated monthly income</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-gold-ink tab-number">
            {format(monthly, { decimals: monthly < 100 ? 2 : 0 })}
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
          <div className="text-xs text-muted-foreground">Annual rental income</div>
          <div className="mt-1 font-display text-2xl font-extrabold tab-number">
            {format(yearly)}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl bg-secondary/60 px-4 py-3 text-xs">
        <span className="text-muted-foreground">5-year total income + capital projection*</span>
        <span className="font-bold text-foreground tab-number">{format(projectedTotal, { compact: true })}</span>
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
        *Illustrative simulation assuming {appreciationBonus}% annual capital appreciation and constant
        rental yield reinvested without compounding. Demo Mode figures only — not a guarantee.
      </p>

      <Button className="mt-5 w-full" size="lg" asChild>
        <Link href="/properties">
          Browse Assets from {format(50)} / share <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

export function MarketTicker({ properties }: { properties: Property[] }) {
  const items = [...properties.slice(0, 8), ...properties.slice(0, 8)];
  return (
    <div className="relative overflow-hidden border-y border-border/60 bg-secondary/40 py-3">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-background to-transparent" />
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {items.map((p, idx) => (
          <Link
            key={`${p.id}-${idx}`}
            href={`/properties/${p.slug}`}
            className="flex items-center gap-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="font-bold text-foreground">{p.city}</span>
            <span>{p.title}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-500 dark:text-emerald-400">
              {p.expectedYield}% yield <ArrowUpRight className="h-3 w-3" />
            </span>
            <span className="text-gold-400">◆</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-ink">
            <Check className="h-3 w-3 stroke-[3]" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
