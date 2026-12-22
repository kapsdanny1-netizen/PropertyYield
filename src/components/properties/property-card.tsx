"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  MapPin,
  Maximize2,
  TrendingUp,
} from "lucide-react";
import type { Property } from "@/types";
import { PROPERTY_TYPE_LABELS, fundingPercent, formatNumber } from "@/lib/utils";
import { useMoney } from "@/store/use-currency";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { CompareButton } from "@/components/compare/compare-button";
import { cn } from "@/lib/utils";

export function PropertyCard({
  property,
  view = "grid",
  priority = false,
  className,
}: {
  property: Property;
  view?: "grid" | "list";
  priority?: boolean;
  className?: string;
}) {
  const { format } = useMoney();
  const fundedPct = fundingPercent(property);
  const soldOut = property.availableShares <= 0;
  const minTicket = property.fractionalAvailable
    ? property.minShares * property.sharePrice
    : property.price;

  const statusBadge =
    property.status === "NEW" || property.availableShares === property.totalShares
      ? { label: "New Offering", variant: "info" as const }
      : soldOut || property.status === "FUNDED"
        ? { label: "Fully Funded", variant: "success" as const }
        : { label: "Funding Open", variant: "gold" as const };

  if (view === "list") {
    return (
      <div
        className={cn(
          "glass-card group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400/40 md:flex-row",
          className
        )}
      >
        <Link
          href={`/properties/${property.slug}`}
          className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden md:aspect-auto md:w-72 lg:w-80"
        >
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            sizes="(max-width: 768px) 100vw, 340px"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            priority={priority}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <Badge variant="glass">{PROPERTY_TYPE_LABELS[property.type]}</Badge>
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
          </div>
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md border border-white/10">
            <TrendingUp className="h-3.5 w-3.5" />
            {property.expectedYield}% net yield
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-gold-ink" />
                  {property.address.split(",")[0]}, {property.city}, {property.country}
                </div>
                <Link href={`/properties/${property.slug}`} className="hover:text-gold-ink transition-colors">
                  <h3 className="font-display text-xl font-bold tracking-tight">{property.title}</h3>
                </Link>
              </div>
              <WishlistButton propertyId={property.id} variant="outline" />
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{property.tagline}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              {property.bedrooms > 0 ? (
                <>
                  <span className="flex items-center gap-1.5">
                    <BedDouble className="h-3.5 w-3.5" /> {property.bedrooms} Bed
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Bath className="h-3.5 w-3.5" /> {property.bathrooms} Bath
                  </span>
                </>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> {property.unitCount} Commercial Units
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Maximize2 className="h-3.5 w-3.5" /> {formatNumber(property.areaSqft)} sq ft
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-border/70 pt-4 sm:flex-row sm:items-center">
            <div>
              <div className="font-display text-2xl font-extrabold tab-number">{format(property.price)}</div>
              <div className="text-xs text-muted-foreground">
                {property.fractionalAvailable
                  ? `${format(property.sharePrice)} per share · Min ${format(minTicket)}`
                  : "Full ownership acquisition only"}
              </div>
            </div>

            <div className="w-full sm:w-48">
              {property.fractionalAvailable && (
                <div className="mb-2">
                  <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                    <span>{fundedPct}% funded</span>
                    <span>{formatNumber(property.availableShares)} sh left</span>
                  </div>
                  <Progress value={fundedPct} className="h-1.5" />
                </div>
              )}
              <div className="flex gap-2">
                <Link href={`/properties/${property.slug}`} className="flex-1">
                  <span className="flex h-9 w-full items-center justify-center rounded-lg bg-gold-gradient px-3 text-xs font-bold text-navy-950 hover:brightness-105">
                    View Deal
                  </span>
                </Link>
                <CompareButton propertyId={property.id} showLabel={false} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/35 hover:shadow-gold-soft",
        className
      )}
    >
      <div className="relative aspect-[16/11] w-full overflow-hidden">
        <Link href={`/properties/${property.slug}`} className="block h-full w-full">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            priority={priority}
          />
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20" />

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            {PROPERTY_TYPE_LABELS[property.type]}
          </span>
          <Badge variant={statusBadge.variant} className="text-[11px] py-1">
            {statusBadge.label}
          </Badge>
        </div>

        <div className="absolute right-3 top-3">
          <WishlistButton propertyId={property.id} />
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-950/70 px-2.5 py-1.5 text-sm font-bold text-emerald-300 backdrop-blur-md shadow-lg">
            <TrendingUp className="h-4 w-4" />
            {property.expectedYield}%
            <span className="text-[11px] font-medium text-emerald-100/80">yield</span>
          </div>
          <span className="rounded-lg bg-black/45 px-2 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
            {property.city}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-gold-ink shrink-0" />
          <span className="truncate">
            {property.city}, {property.country}
          </span>
        </div>

        <Link href={`/properties/${property.slug}`} className="mt-1.5 block">
          <h3 className="font-display text-lg font-bold leading-snug tracking-tight transition-colors group-hover:text-gold-ink line-clamp-1">
            {property.title}
          </h3>
        </Link>

        <div className="mt-3.5 flex items-baseline justify-between">
          <div>
            <div className="font-display text-2xl font-extrabold tab-number tracking-tight">
              {format(property.price, { compact: property.price >= 2_000_000 })}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {property.fractionalAvailable
                ? `${format(property.sharePrice)}/share`
                : "Full ownership only"}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-gold-ink">+{property.appreciationRate}%</div>
            <div className="text-[10px] text-muted-foreground">Proj. appreciation</div>
          </div>
        </div>

        <div className="mt-4 border-t border-border/70 pt-3.5">
          {property.fractionalAvailable ? (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  From <span className="font-semibold text-foreground">{format(minTicket)}</span>
                </span>
                <span className="font-semibold text-foreground/80">{fundedPct}% funded</span>
              </div>
              <Progress value={fundedPct} className="h-1.5" />
            </div>
          ) : (
            <div className="rounded-lg bg-secondary/70 px-3 py-2 text-xs text-muted-foreground">
              Acquire 100% of the asset ·{" "}
              <span className="font-semibold text-foreground">{format(minTicket)}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between pt-1">
          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-ink hover:underline underline-offset-4"
          >
            View opportunity <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {property.bedrooms > 0 ? (
              <>
                <BedDouble className="h-3.5 w-3.5" />
                <span className="font-medium">{property.bedrooms} bd</span>
              </>
            ) : (
              <>
                <Building2 className="h-3.5 w-3.5" />
                <span className="font-medium">Commercial</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
