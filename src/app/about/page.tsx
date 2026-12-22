import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Globe2, HeartHandshake, ShieldCheck, Sparkles, Target, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, CtaBanner, NewsletterSection } from "@/components/marketing/marketing-blocks";
import { AnimatedStat } from "@/components/marketing/home-interactive";
import { Reveal } from "@/components/shared/common";
import { CITY_PRESETS } from "@/lib/data/cities";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About — Why PropertyYield",
  description:
    "Why we built PropertyYield: making institutional-grade real estate investing understandable, accessible and transparent through immersive simulation.",
};

export default async function AboutPage() {
  const properties = await getStore().listProperties();
  const countriesCount = new Set(properties.map((p) => p.country)).size;

  return (
    <div>
      <PageHeader
        eyebrow="About PropertyYield"
        title={
          <>
            Opening the doors of{" "}
            <span className="text-gradient-gold">trophy real estate</span> to everyone
          </>
        }
        description="Property ownership has always been the world's most trusted store of wealth — locked behind million-dollar tickets and opaque intermediaries. PropertyYield shows a better way."
      />

      <section className="bg-navy-950 pb-14 text-white">
        <div className="container grid grid-cols-2 gap-8 border-y border-white/10 py-10 sm:grid-cols-4">
          <AnimatedStat value={properties.length} label="Curated properties" />
          <AnimatedStat value={countriesCount} label="Countries represented" />
          <AnimatedStat value={11} label="Cities in our universe" />
          <AnimatedStat value={250} prefix="$" suffix="k" label="Virtual capital on sign-up" />
        </div>
      </section>

      <section className="container py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] border border-border shadow-glass">
              <Image
                src="/images/about.jpg"
                alt="Contemporary luxury architecture designed for long-term value"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 600px"
              />
            </div>
          </Reveal>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold-ink">
              Our Mission
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Learn real estate by doing — not by risking your savings.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              PropertyYield is a full-stack simulation of a modern fractional real estate platform.
              Every building has real-world geography, believable leasing economics, detailed
              operating expense assumptions and downloadable prospectuses — yet every dollar you
              invest is virtual.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Whether you&apos;re exploring your first $500 apartment allocation or modeling a $3.2
              million full-ownership office acquisition, PropertyYield lets you test strategies,
              experience monthly distributions and understand risk in a zero-consequence sandbox.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/properties">Browse the Portfolio</Link>
              </Button>
              <Button variant="outline-gold" asChild>
                <Link href="/documents">Visit Document Vault</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/30 py-20">
        <div className="container">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Target,
                title: "Radical Clarity",
                desc: "Net yields, gross rents, expense ratios and management fees are shown clearly on every single asset.",
              },
              {
                icon: Eye,
                title: "Global Perspective",
                desc: "Compare Lagos and London, Dubai and Tokyo, New York and Cape Town — and view prices in 6 currencies.",
              },
              {
                icon: ShieldCheck,
                title: "Zero Financial Risk",
                desc: "Demo Mode banner is always visible. Nothing on this platform moves real money.",
              },
              {
                icon: HeartHandshake,
                title: "Institutional Quality",
                desc: "From PDF statements to SPV documents and income statements — built like a real fintech product.",
              },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="glass-card rounded-3xl p-6">
                  <Icon className="h-7 w-7 text-gold-ink" />
                  <h3 className="mt-4 font-display text-lg font-bold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-ink">
              <Globe2 className="h-3.5 w-3.5" /> Where We Invest (Simulated)
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              11 cities, 6 currencies, one connected market
            </h2>
          </div>
          <Button variant="link" asChild className="hidden sm:inline-flex">
            <Link href="/properties">View all</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CITY_PRESETS.slice(0, 8).map((c, idx) => (
            <Reveal key={c.city} delay={idx * 0.05}>
              <Link
                href={`/properties?city=${encodeURIComponent(c.city)}`}
                className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-2xl p-5 text-white"
              >
                <Image
                  src={c.image}
                  alt={c.city}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="300px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="relative">
                  <div className="text-[11px] text-gold-200">{c.avgYieldLabel}</div>
                  <div className="font-display text-xl font-extrabold">{c.city}</div>
                  <div className="text-[11px] text-slate-300">{c.country}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container pb-4">
        <NewsletterSection />
      </section>

      <CtaBanner />
    </div>
  );
}
