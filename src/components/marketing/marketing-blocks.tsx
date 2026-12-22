"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  align = "center",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  children?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-navy-950 py-14 text-white sm:py-20">
      <div className="absolute inset-0 bg-hero-radial opacity-90" />
      <div className="absolute inset-0 bg-grid-subtle opacity-70" />
      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}
        >
          {eyebrow && (
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-400/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              {eyebrow}
            </span>
          )}
          <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 text-base leading-relaxed text-slate-300/90 sm:text-lg">
              {description}
            </p>
          )}
          {children && <div className="mt-7">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}

export function CtaBanner({
  title = "Own a piece of iconic addresses",
  subtitle = "Start with simulated shares in landmark apartments, townhouses and commercial spaces across six countries. $250,000 in virtual capital, zero real-world risk.",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="container py-16 sm:py-24">
      <div className="relative overflow-hidden rounded-[2rem] border border-gold-400/20 bg-navy-950 px-6 py-14 text-center text-white shadow-2xl sm:px-12">
        <div className="absolute inset-0 bg-hero-radial" />
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-300" /> Demo Mode · Virtual funds only
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-slate-300 sm:text-base">{subtitle}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href="/properties">
                Explore Properties <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="glass"
              className="w-full sm:w-auto"
              asChild
            >
              <Link href="/register">Start Investing Free</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Enter a valid email address");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscription failed");
      setDone(true);
      toast.success("Subscribed — demo confirmation logged");
    } catch (err: any) {
      toast.error(err.message || "Could not subscribe");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8">
      {done ? (
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-display text-lg font-bold">You&apos;re on the list</h4>
            <p className="text-sm text-muted-foreground">
              We&apos;ve simulated an email to <span className="font-semibold text-foreground">{email}</span>. No real emails leave Demo Mode.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid items-center gap-6 md:grid-cols-[1fr_1.15fr]">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-ink">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-lg font-bold">New curated drops, first</h4>
              <p className="text-sm text-muted-foreground">
                Monthly yield briefings, new building launches and simulated payout recaps.
              </p>
            </div>
          </div>
          <form onSubmit={onSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-12 flex-1 bg-background/60"
              aria-label="Email address"
            />
            <Button type="submit" size="lg" disabled={loading} className="shrink-0">
              {loading ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
