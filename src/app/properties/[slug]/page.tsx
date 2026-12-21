import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  GraduationCap,
  MapPin,
  Maximize2,
  Share2,
  ShieldCheck,
  ShoppingBag,
  TrainFront,
  Utensils,
} from "lucide-react";
import { getStore } from "@/lib/store";
import { getCurrentUser } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Money } from "@/components/shared/money";
import { PropertyCard } from "@/components/properties/property-card";
import { PropertyGallery } from "@/components/properties/property-gallery";
import { InvestmentSidebar } from "@/components/properties/investment-sidebar";
import { ReturnsCalculator } from "@/components/properties/returns-calculator";
import { PropertyDocumentsSection } from "@/components/properties/documents-section";
import { PropertyMap } from "@/components/maps";
import { SectionHeading } from "@/components/shared/common";
import { PROPERTY_TYPE_LABELS, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const p = await getStore().getProperty(params.slug);
  if (!p) return { title: "Property Not Found" };
  return {
    title: `${p.title} — ${p.city}`,
    description: `${p.title} in ${p.city}, ${p.country}. Target net rental yield ${p.expectedYield}%. ${p.tagline}`,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const store = getStore();
  const property = await store.getProperty(params.slug);
  if (!property) notFound();

  const [allProperties, user] = await Promise.all([
    store.listProperties(),
    getCurrentUser(),
  ]);

  const similar = allProperties
    .filter((p) => p.id !== property.id)
    .sort((a, b) => {
      const scoreA =
        (a.city === property.city ? 2 : 0) + (a.type === property.type ? 1 : 0);
      const scoreB =
        (b.city === property.city ? 2 : 0) + (b.type === property.type ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, 3);

  const netAnnualRent = Math.round(property.price * (property.expectedYield / 100));
  const impliedGrossRent =
    property.annualGrossRent > 0 ? property.annualGrossRent : netAnnualRent * 1.25;
  const opExAmount =
    property.operatingExpenses > 0
      ? property.operatingExpenses
      : Math.round(impliedGrossRent * (property.opExRatio / 100));
  const mgmtFeeAmount = Math.max(
    0,
    impliedGrossRent - opExAmount - netAnnualRent
  );

  const nearbyIcon = (cat: string) => {
    switch (cat) {
      case "transport":
        return TrainFront;
      case "dining":
        return Utensils;
      case "education":
        return GraduationCap;
      case "business":
        return Compass;
      default:
        return ShoppingBag;
    }
  };

  const statusLabel =
    property.status === "NEW"
      ? "New Release"
      : property.status === "FUNDED"
        ? "Fully Funded"
        : `${property.status === "FUNDING" ? "Open for Investment" : ""}`;

  return (
    <div className="bg-background pb-24 text-foreground">
      {/* Breadcrumb bar */}
      <div className="border-b border-border/60 bg-secondary/25">
        <div className="container flex flex-wrap items-center justify-between gap-2 py-3 text-xs text-muted-foreground">
          <nav className="flex flex-wrap items-center gap-1.5">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link href="/properties" className="hover:text-foreground">Properties</Link>
            <span>/</span>
            <Link
              href={`/properties?city=${encodeURIComponent(property.city)}`}
              className="hover:text-foreground"
            >
              {property.city}
            </Link>
            <span>/</span>
            <span className="font-semibold text-foreground">{property.title}</span>
          </nav>
          <span className="text-[11px] text-gold-ink font-medium">Demo Mode · Simulated Listing</span>
        </div>
      </div>

      <div className="container pt-6 sm:pt-8">
        {/* Title header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{PROPERTY_TYPE_LABELS[property.type]}</Badge>
              {statusLabel && <Badge variant="success">{statusLabel}</Badge>}
              {property.fractionalAvailable ? (
                <Badge variant="outline">Fractional from {property.minShares} share{property.minShares > 1 ? "s" : ""}</Badge>
              ) : (
                <Badge variant="secondary">Full Ownership Only</Badge>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[42px]">
              {property.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">{property.tagline}</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
              <MapPin className="h-4 w-4 text-gold-ink" />
              {property.address}, {property.city}, {property.country}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:pb-1">
            <div className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground sm:flex">
              <ShieldCheck className="h-4 w-4 text-gold-ink" /> Independent SPV Offering
            </div>
          </div>
        </div>

        {/* Gallery */}
        <PropertyGallery images={property.images} title={property.title} />

        {/* Key metrics strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[
            { label: "Expected Net Yield", value: `${property.expectedYield}%`, money: undefined, highlight: true },
            { label: "Projected Appreciation", value: `+${property.appreciationRate}%`, money: undefined },
            { label: "Occupancy Rate", value: `${property.occupancyRate}%`, money: undefined },
            { label: "Total Offering Value", money: property.price, highlight: false },
            { label: "Investor Co-Owners", value: formatNumber(property.investorCount), money: undefined },
            { label: "Year Built / Refurb.", value: String(property.yearBuilt), money: undefined },
          ].map((s) => (
            <div key={s.label} className="glass-card rounded-2xl p-4 text-center sm:text-left">
              <div className="text-[11px] text-muted-foreground">{s.label}</div>
              <div
                className={`mt-1.5 font-display text-xl font-extrabold tab-number sm:text-2xl ${
                  s.highlight ? "text-emerald-500 dark:text-emerald-400" : ""
                }`}
              >
                {s.money !== undefined ? <Money value={s.money} compact /> : s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Main 2-col */}
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_390px]">
          {/* Left content */}
          <div className="space-y-12">
            {/* About */}
            <section>
              <h2 className="font-display text-xl font-bold sm:text-2xl">About this opportunity</h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                {property.description}
              </p>

              <h3 className="mt-8 mb-4 font-display text-base font-bold">Investment highlights</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {property.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-secondary/25 p-3.5 text-xs font-medium leading-relaxed sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {property.bedrooms > 0 ? (
                  <>
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-3 text-xs font-semibold">
                      <BedDouble className="h-4 w-4 text-gold-ink" /> {property.bedrooms} Bedrooms
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-3 text-xs font-semibold">
                      <Bath className="h-4 w-4 text-gold-ink" /> {property.bathrooms} Bathrooms
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-3 text-xs font-semibold">
                      <Building2 className="h-4 w-4 text-gold-ink" /> {property.unitCount} Units
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-3 text-xs font-semibold">
                      <Car className="h-4 w-4 text-gold-ink" /> Commercial Grade
                    </div>
                  </>
                )}
                <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-3 text-xs font-semibold">
                  <Maximize2 className="h-4 w-4 text-gold-ink" /> {formatNumber(property.areaSqft)} sq ft
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-3 text-xs font-semibold">
                  <Calendar className="h-4 w-4 text-gold-ink" /> Built {property.yearBuilt}
                </div>
              </div>
            </section>

            {/* Returns Calculator */}
            <ReturnsCalculator property={property} />

            {/* Financials */}
            <section id="financials" className="scroll-mt-32">
              <h2 className="font-display text-xl font-bold sm:text-2xl">Projected Financials</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Full transparency on how rent flows from tenants to shareholders.
              </p>

              <div className="glass-card mt-5 overflow-hidden rounded-3xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <tbody>
                      {[
                        ["Offering valuation (total shares)", <Money key="a" value={property.price} />],
                        ["Annual gross scheduled rent", <Money key="b" value={Math.round(impliedGrossRent)} />],
                        [`Operating expenses (${property.opExRatio}%)`, <Money key="c" value={-Math.round(opExAmount)} />],
                        ["Platform & asset management fee", <Money key="d" value={-Math.round(mgmtFeeAmount)} />],
                        ["Net annual distributable rent", <Money key="e" value={Math.round(netAnnualRent)} />],
                        ["Target net rental yield", `${property.expectedYield}%`],
                        ["Projected capital appreciation", `${property.appreciationRate}% p.a.`],
                        ["Valuation multiplier (vs. offer)", `${property.valuationMultiplier}×`],
                        ["Share price (offering)", <Money key="f" value={property.sharePrice} />],
                        ["Total shares / available now", `${property.totalShares.toLocaleString()} / ${property.availableShares.toLocaleString()}`],
                      ].map(([k, v], i) => (
                        <tr
                          key={i}
                          className={`border-b border-border/60 last:border-b-0 ${i === 4 ? "bg-gold-400/10 font-bold text-gold-ink" : ""}`}
                        >
                          <td className="px-5 py-3.5 text-xs sm:text-sm">{k}</td>
                          <td className="px-5 py-3.5 text-right font-semibold tab-number text-xs sm:text-sm">
                            {v}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Neighborhood & Map */}
            <section id="location" className="scroll-mt-32">
              <h2 className="font-display text-xl font-bold sm:text-2xl">Location & Neighbourhood</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {property.neighborhoodDescription}
              </p>

              <div className="mt-5 overflow-hidden rounded-3xl border border-border shadow-glass">
                <PropertyMap
                  latitude={property.latitude}
                  longitude={property.longitude}
                  title={property.title}
                  priceLabel={`$${property.expectedYield}% · ${property.city}`}
                  className="h-[400px] w-full sm:h-[440px]"
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Interactive map in Demo Mode · Pins and street grid rendered offline · Coordinates:{" "}
                {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}
              </p>

              {property.nearby.length > 0 && (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {property.nearby.map((n, i) => {
                    const Icon = nearbyIcon(n.category);
                    return (
                      <div
                        key={`${n.label}-${i}`}
                        className="flex items-center justify-between rounded-xl border border-border bg-secondary/20 px-4 py-3"
                      >
                        <span className="flex items-center gap-2.5 text-xs font-medium sm:text-sm">
                          <Icon className="h-4 w-4 text-gold-ink" /> {n.label}
                        </span>
                        <span className="text-xs font-bold text-muted-foreground">{n.distance}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Documents */}
            <PropertyDocumentsSection
              documents={property.documents}
              isAuthenticated={Boolean(user)}
            />
          </div>

          {/* Sticky investment sidebar */}
          <aside className="lg:sticky lg:top-32">
            <InvestmentSidebar
              property={property}
              walletBalance={user?.walletBalance}
            />
          </aside>
        </div>

        {/* Similar properties */}
        {similar.length > 0 && (
          <section className="mt-24 border-t border-border/60 pt-16">
            <SectionHeading
              eyebrow="Keep Exploring"
              title="Similar opportunities"
              action={
                <Link
                  href="/properties"
                  className="text-sm font-semibold text-gold-ink hover:underline"
                >
                  View all properties →
                </Link>
              }
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
