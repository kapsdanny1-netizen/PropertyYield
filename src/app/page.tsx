import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Coins,
  FileCheck2,
  Globe2,
  LineChart,
  LockKeyhole,
  MapPin,
  PieChart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { getStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading, Reveal } from "@/components/shared/common";
import {
  FeaturedPropertiesSection,
  HeroPortfolioCard,
  AnimatedStat,
  MiniYieldCalculator,
  MarketTicker,
} from "@/components/marketing/home-interactive";
import { CtaBanner, NewsletterSection } from "@/components/marketing/marketing-blocks";
import { PLATFORM_STATS } from "@/lib/constants";

export const dynamic = "force-dynamic";

const CITIES_SHOWCASE = [
  {
    city: "Lagos",
    tag: "West Africa hub",
    yieldRange: "10.6% yields",
    image: "/images/properties/obsidian-residences/1.jpg",
  },
  {
    city: "London",
    tag: "Global blue-chip",
    yieldRange: "6.4–8.8% yields",
    image: "/images/properties/mayfair-heritage-mews/1.jpg",
  },
  {
    city: "Dubai",
    tag: "Marina lifestyle",
    yieldRange: "8.4% yields",
    image: "/images/properties/marina-horizon-residence/1.jpg",
  },
  {
    city: "New York",
    tag: "Tribeca trophy",
    yieldRange: "5.8% yields",
    image: "/images/properties/tribeca-atelier-penthouse/1.jpg",
  },
  {
    city: "Bali",
    tag: "Resort income",
    yieldRange: "11.4% yields",
    image: "/images/properties/canggu-horizon-estate/1.jpg",
  },
  {
    city: "Cape Town",
    tag: "Coastal full-buy",
    yieldRange: "Full ownership",
    image: "/images/properties/bantry-bay-coastal-residence/1.jpg",
  },
];

const TESTIMONIALS = [
  {
    name: "Amara Nwosu",
    role: "Product Designer · Lagos",
    quote:
      "I started with 25 shares in a Lagos waterfront apartment and 10 in Dubai Marina using virtual funds. Seeing how rental yield and appreciation interact changed how I think about property.",
    initials: "AN",
    property: "Obsidian, Lagos · 10.6% net yield",
  },
  {
    name: "James Whitmore",
    role: "Portfolio Manager · London",
    quote:
      "The financial models and independent valuation PDFs are laid out like real institutional memos. PropertyYield makes cash-flow analysis refreshingly transparent.",
    initials: "JW",
    property: "Mayfair Heritage · 6.4% net yield",
  },
  {
    name: "Sofia Almeida",
    role: "Founder · Lisbon",
    quote:
      "Multi-currency display in EUR, GBP and USD plus live portfolio tick simulations make comparing global cities effortless. The cleanest real estate demo I have used.",
    initials: "SA",
    property: "Alfama River Lofts · 7.9% net yield",
  },
];

export default async function HomePage() {
  const properties = await getStore().listProperties();
  const sortedForHome = [...properties].sort(
    (a, b) => Number(b.featured) - Number(a.featured)
  );

  return (
    <div className="bg-background text-foreground">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <Image
          src="/images/hero.jpg"
          alt="Twilight waterfront skyline of landmark properties"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050912] via-[#050912]/92 to-[#050912]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050912] via-transparent to-[#050912]/50" />
        <div className="pointer-events-none absolute -left-24 top-20 h-96 w-96 rounded-full bg-gold-500/15 blur-[120px]" />

        <div className="container relative grid min-h-[740px] items-center gap-14 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-xs font-semibold text-gold-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-gold-300" />
              Institutional real estate, now fractional — Demo Mode
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-6xl lg:text-[68px]">
              Own landmark real estate.{" "}
              <span className="bg-gold-text-gradient bg-clip-text text-transparent">
                Earn on every brick.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Buy shares from $50 in curated apartments, penthouses and commercial icons across
              11 global cities. Collect simulated monthly rental income — starting with{" "}
              <span className="font-semibold text-white">$250,000 in virtual capital</span>.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="xl" asChild className="shadow-gold">
                <Link href="/properties">
                  Explore Properties <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="xl"
                variant="glass"
                asChild
              >
                <Link href="/register">Start Investing Free</Link>
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-300">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-400" /> $250k virtual starter wallet
              </span>
              <span className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-gold-400" /> Monthly simulated payouts
              </span>
              <span className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-gold-400" /> Downloadable deal PDFs
              </span>
            </div>

            <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4">
              <AnimatedStat value={486} prefix="$" suffix="M+" label="Curated property value" />
              <AnimatedStat value={7.8} decimals={1} suffix="%" label="Avg. target net yield" />
              <AnimatedStat value={11} suffix=" cities" label="Global property markets" />
              <AnimatedStat value={38400} suffix="+" label="Simulated demo community" />
            </div>
          </div>

          <div className="lg:pl-6">
            <HeroPortfolioCard featured={sortedForHome.filter((p) => p.fractionalAvailable)} />
          </div>
        </div>
      </section>

      <MarketTicker properties={sortedForHome} />

      {/* FEATURED OPPORTUNITIES */}
      <section className="container py-20 sm:py-24">
        <SectionHeading
          eyebrow="Curated Opportunities"
          title="Vetted buildings. Cash-flow first."
          description="Handpicked residential, lifestyle and commercial assets with transparent net yields, independent valuation summaries and downloadable prospectuses."
          action={
            <Button variant="outline-gold" asChild>
              <Link href="/properties">
                View all {properties.length} properties <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        />
        <FeaturedPropertiesSection properties={sortedForHome} />
      </section>

      {/* GLOBAL CITIES */}
      <section className="relative overflow-hidden bg-navy-950 py-20 text-white sm:py-24">
        <div className="absolute inset-0 bg-hero-radial opacity-70" />
        <div className="container relative">
          <SectionHeading
            light
            eyebrow="Global Footprint"
            title="Invest where people want to live and work"
            description="From Atlantic waterfront towers in Lagos to Mayfair mews houses and Bali hospitality estates — diversify across currencies, continents and tenant profiles."
            action={
              <Button
                variant="glass"
                asChild
              >
                <Link href="/properties">
                  Open interactive map <Globe2 className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            }
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CITIES_SHOWCASE.map((c, i) => (
              <Reveal key={c.city} delay={i * 0.06}>
                <Link
                  href={`/properties?city=${encodeURIComponent(c.city)}`}
                  className="group relative block h-64 overflow-hidden rounded-2xl border border-white/10"
                >
                  <Image
                    src={c.image}
                    alt={c.city}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md border border-white/15">
                    {c.tag}
                  </div>
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-1 text-xs text-gold-300">
                        <MapPin className="h-3 w-3" /> Global City
                      </div>
                      <h3 className="mt-0.5 font-display text-2xl font-extrabold">{c.city}</h3>
                    </div>
                    <span className="rounded-xl bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-300 backdrop-blur-md border border-emerald-400/20">
                      {c.yieldRange}
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container py-20 sm:py-24">
        <SectionHeading
          eyebrow="How It Works"
          title="From browsing to rental income in four simple steps"
          description="Real asset mechanics, zero real-world friction. Everything on PropertyYield runs on virtual funds in Demo Mode."
          align="center"
        />

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-border/70 shadow-glass">
              <Image
                src="/images/how-it-works.jpg"
                alt="Architect reviewing premium property portfolio plans"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-200">Example allocation · Simulated</div>
                    <div className="mt-0.5 font-display text-lg font-bold">
                      250 shares · 8.4% net yield
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-extrabold text-gold-300 tab-number">
                      $525/mo
                    </div>
                    <div className="text-[11px] text-slate-200">estimated rent</div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4">
            {[
              {
                icon: Building2,
                step: "01",
                title: "Explore vetted global properties",
                body: "Compare net rental yield, occupancy, projected appreciation and full PDF financial models. Filter by city, property type and minimum ticket.",
              },
              {
                icon: PieChart,
                step: "02",
                title: "Choose fractional shares or full ownership",
                body: "Buy fractional shares from $50 in income-producing assets, or acquire 100% of full-ownership buildings like Bantry Bay and Shoreditch Tech Exchange.",
              },
              {
                icon: Wallet,
                step: "03",
                title: "Fund your virtual wallet",
                body: "Every new account receives $250,000 in simulated capital. Top up your wallet anytime in one click — or convert from 6 supported currencies.",
              },
              {
                icon: TrendingUp,
                step: "04",
                title: "Earn monthly rent & manage your portfolio",
                body: "Run simulated monthly distributions, watch live value ticks, download income statements and list shares for sale whenever you want liquidity.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={idx * 0.07}>
                  <div className="glass-card group flex gap-5 rounded-2xl p-5 transition-all hover:border-gold-400/40 sm:p-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-ink transition-transform group-hover:scale-105">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                        Step {item.step}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <div className="mt-10 text-center">
          <Button variant="link" asChild className="h-auto max-w-full whitespace-normal text-base">
            <Link href="/how-it-works">
              Deep dive into ownership structure, fees & payouts <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-y border-border/60 bg-secondary/40 py-20 sm:py-24">
        <div className="container">
          <SectionHeading
            eyebrow="Why PropertyYield"
            title="Built for a new generation of property investors"
            description="Institutional deal discipline meets modern fintech transparency — fractional ownership, passive income and complete visibility into every number."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: PieChart,
                title: "Fractional Ownership",
                subtitle: "From $50 per share",
                points: [
                  "Own real economic shares of landmark SPVs",
                  "Diversify across 6+ cities with a single wallet",
                  "Full-ownership option for qualified buyers",
                ],
              },
              {
                icon: Coins,
                title: "Passive Income",
                subtitle: "Monthly rental distributions",
                points: [
                  "Income sourced from realistic net yields of 5.6–11.4%",
                  "Simulate rent payouts anytime and watch your wallet grow",
                  "Automatic ledger entries, email confirmations & receipts",
                ],
              },
              {
                icon: LineChart,
                title: "Transparent Returns",
                subtitle: "Every assumption on the table",
                points: [
                  "Gross vs net yield, OpEx ratios and management fees disclosed",
                  "Independent valuation & prospectus PDFs you can download",
                  "Zero hidden spreads — clear share prices & performance charts",
                ],
              },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <Reveal key={b.title} delay={i * 0.08}>
                  <div className="glass-card flex h-full flex-col rounded-3xl p-7">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-gradient text-navy-950 shadow-gold">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-bold text-gold-ink">{b.subtitle}</span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold">{b.title}</h3>
                    <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                      {b.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CALCULATOR */}
      <section className="container grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2">
        <Reveal>
          <Badge variant="default" className="mb-4">
            <Coins className="h-3 w-3" /> Investment Simulator
          </Badge>
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            See how small shares compound into{" "}
            <span className="text-gradient-gold">meaningful income</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            Adjust your allocation and strategy to model monthly cash flow and 5-year capital
            growth. PropertyYield tracks net rental yield separately from appreciation — so you
            know exactly where every dollar of return comes from.
          </p>
          <div className="mt-8 space-y-4">
            {[
              {
                icon: Users,
                title: "Co-own alongside thousands of global investors",
                text: "Each property tracks investor count, funding progress and remaining share availability in real time.",
              },
              {
                icon: LockKeyhole,
                title: "Ring-fenced SPV structure (modeled)",
                text: "Our documents explain how special purpose vehicles hold title and distribute net rent to shareholders.",
              },
              {
                icon: ShieldCheck,
                title: "Risk-free Demo Mode",
                text: "Experiment with $250,000 of virtual funds. Reset your portfolio with one click in Settings anytime.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-gold-ink">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold">{f.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{f.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <MiniYieldCalculator properties={sortedForHome} />
        </Reveal>
      </section>

      {/* TRUST INDICATORS */}
      <section className="bg-navy-950 py-20 text-white">
        <div className="container">
          <SectionHeading
            light
            align="center"
            eyebrow="Trust & Transparency"
            title="Institutional standards, thoughtfully modeled"
            description="Every deal comes with structured due-diligence documents and clear governance — simulated end-to-end on PropertyYield."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "SPV Ring-Fencing", desc: "Each property sits in its own vehicle so investors hold clean economic rights." },
              { title: "Independent Valuations", desc: "Third-party appraisal summaries benchmark every offering price." },
              { title: "Occupancy & Tenant Data", desc: `${PLATFORM_STATS.payoutOnTime} simulated payout consistency backed by strong occupancy assumptions.` },
              { title: "Clear Fee Disclosure", desc: "Operating expenses and management fee ratios published upfront on every asset." },
            ].map((t) => (
              <div
                key={t.title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition-colors hover:border-gold-400/30"
              >
                <ShieldCheck className="h-7 w-7 text-gold-300" />
                <h3 className="mt-4 font-display text-base font-bold">{t.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300/85">{t.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-3xl border border-white/10 bg-white/[0.035] p-7">
                <div className="text-xs font-semibold text-gold-300">{t.property}</div>
                <p className="mt-4 text-sm leading-relaxed text-slate-200">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-gradient text-xs font-extrabold text-navy-950">
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-400">
            Illustrative testimonials from fictional investor personas created for this demonstration platform.
          </p>
        </div>
      </section>

      {/* FAQ PREVIEW */}
      <section className="container max-w-4xl py-20 sm:py-24">
        <SectionHeading
          align="center"
          eyebrow="Questions, Answered"
          title="Curious how it works?"
          description="The essentials on fractional ownership, payouts, full-ownership purchases and Demo Mode."
        />
        <Accordion type="single" collapsible defaultValue="q1" className="mt-10 space-y-3">
          {[
            {
              id: "q1",
              q: "Is PropertyYield using real money?",
              a: "No — PropertyYield runs in Demo Mode. Every investment, wallet balance, rental payout, property value tick and email is simulated. You receive $250,000 in virtual capital on sign-up and can add or reset funds at any time.",
            },
            {
              id: "q2",
              q: "How does fractional ownership work?",
              a: "Each property is divided into a fixed number of shares with a published share price. You buy any number of shares between the property's minimum ticket and its remaining available shares, and earn rental income proportional to your shareholding.",
            },
            {
              id: "q3",
              q: "Can I buy an entire property outright?",
              a: "Yes! Use Full Ownership mode on a property page to buy all remaining available shares (on full-ownership offerings like Bantry Bay Coastal Residence and Shoreditch Tech Exchange, that means 100% of the building). If your virtual wallet needs more funds, a top-up prompt opens automatically.",
            },
            {
              id: "q4",
              q: "How is rental income calculated?",
              a: "Monthly income per share is derived from the property's net annual yield multiplied by your invested value and divided by 12. You can trigger a simulated payout anytime from your Portfolio or Dashboard.",
            },
            {
              id: "q5",
              q: "Can I sell my shares later?",
              a: "Yes. Head to the Portfolio page, choose a holding and sell some or all of your shares. Proceeds are credited straight back to your virtual wallet based on current valuation.",
            },
          ].map((f) => (
            <AccordionItem key={f.id} value={f.id} className="glass-card rounded-2xl px-5 border-border/60">
              <AccordionTrigger className="text-left text-base font-semibold py-5 hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground pb-5">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-8 text-center">
          <Button variant="outline" asChild>
            <Link href="/faq">
              See all FAQs <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container pb-8">
        <NewsletterSection />
      </section>

      <CtaBanner />
    </div>
  );
}
