"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Building2,
  Filter,
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Property, PropertyType } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PropertyCard } from "@/components/properties/property-card";
import { ExploreMap } from "@/components/maps";
import { useMoney } from "@/store/use-currency";
import { PROPERTY_TYPE_LABELS, cn } from "@/lib/utils";

export interface ExplorerInitialFilters {
  q: string;
  city: string;
  type: string;
  minPrice?: number;
  maxPrice?: number;
  minYield?: number;
  fractionalOnly: boolean;
  sort: string;
}

type ViewMode = "grid" | "list" | "map";

const TYPES: ("ALL" | PropertyType)[] = [
  "ALL",
  "APARTMENT",
  "PENTHOUSE",
  "VILLA",
  "TOWNHOUSE",
  "COMMERCIAL",
];

export function PropertiesExplorer({
  properties,
  initialFilters,
}: {
  properties: Property[];
  initialFilters: ExplorerInitialFilters;
}) {
  const { format } = useMoney();

  const domain = useMemo(() => {
    const prices = properties.map((p) => p.price);
    const lo = prices.length ? Math.floor(Math.min(...prices) / 50000) * 50000 : 150000;
    const hi = prices.length ? Math.ceil(Math.max(...prices) / 50000) * 50000 : 5000000;
    return { lo, hi: Math.max(hi, lo + 50000) };
  }, [properties]);

  const [q, setQ] = useState(initialFilters.q);
  const [city, setCity] = useState(initialFilters.city);
  const [type, setType] = useState<string>(initialFilters.type);
  const [priceRange, setPriceRange] = useState<[number, number]>([
    initialFilters.minPrice ?? domain.lo,
    initialFilters.maxPrice ?? domain.hi,
  ]);
  const [minYield, setMinYield] = useState<number>(initialFilters.minYield ?? 0);
  const [fractionalOnly, setFractionalOnly] = useState<boolean>(initialFilters.fractionalOnly);
  const [sort, setSort] = useState(initialFilters.sort || "featured");
  const [view, setView] = useState<ViewMode>("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const cities = useMemo(() => {
    const set = new Set(properties.map((p) => p.city));
    return Array.from(set).sort();
  }, [properties]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = properties.filter((p) => {
      if (
        term &&
        ![p.title, p.city, p.country, p.state, p.address, p.tagline, ...p.tags]
          .join(" ")
          .toLowerCase()
          .includes(term)
      ) {
        return false;
      }
      if (city !== "ALL" && p.city !== city) return false;
      if (type !== "ALL" && p.type !== type) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      if (p.expectedYield < minYield) return false;
      if (fractionalOnly && !p.fractionalAvailable) return false;
      return true;
    });

    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "yield-desc":
        list = [...list].sort((a, b) => b.expectedYield - a.expectedYield);
        break;
      case "newest":
        list = [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "share-price":
        list = [...list].sort((a, b) => a.sharePrice - b.sharePrice);
        break;
      default:
        list = [...list].sort(
          (a, b) => Number(b.featured) - Number(a.featured) || b.expectedYield - a.expectedYield
        );
    }
    return list;
  }, [properties, q, city, type, priceRange, minYield, fractionalOnly, sort]);

  // Keep URL shareable without triggering server roundtrips
  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city !== "ALL") params.set("city", city);
    if (type !== "ALL") params.set("type", type);
    if (priceRange[0] > domain.lo) params.set("minPrice", String(priceRange[0]));
    if (priceRange[1] < domain.hi) params.set("maxPrice", String(priceRange[1]));
    if (minYield > 0) params.set("minYield", String(minYield));
    if (fractionalOnly) params.set("fractional", "true");
    if (sort !== "featured") params.set("sort", sort);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/properties?${qs}` : "/properties");
  }, [q, city, type, priceRange, minYield, fractionalOnly, sort, domain.lo, domain.hi]);

  const activeFilterCount =
    (q.trim() ? 1 : 0) +
    (city !== "ALL" ? 1 : 0) +
    (type !== "ALL" ? 1 : 0) +
    (priceRange[0] > domain.lo || priceRange[1] < domain.hi ? 1 : 0) +
    (minYield > 0 ? 1 : 0) +
    (fractionalOnly ? 1 : 0);

  function resetFilters() {
    setQ("");
    setCity("ALL");
    setType("ALL");
    setPriceRange([domain.lo, domain.hi]);
    setMinYield(0);
    setFractionalOnly(false);
    setSort("featured");
  }

  const filterControls = (
    <div className="space-y-7">
      {/* City */}
      <div>
        <Label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Location / City
        </Label>
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger className="w-full bg-background/50 h-11">
            <SelectValue placeholder="All cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Cities ({cities.length})</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Property type */}
      <div>
        <Label className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Property Type
        </Label>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                type === t
                  ? "border-gold-400/60 bg-gold-400/15 text-gold-ink shadow-gold-soft"
                  : "border-border bg-background/40 text-muted-foreground hover:border-gold-400/30 hover:text-foreground"
              )}
            >
              {t === "ALL" ? "All Types" : PROPERTY_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Offering Price Range
          </Label>
        </div>
        <div className="mb-3 flex items-center justify-between rounded-xl bg-secondary/50 px-3 py-2 text-xs font-semibold">
          <span>{format(priceRange[0], { compact: true })}</span>
          <span className="text-muted-foreground">to</span>
          <span>{priceRange[1] >= domain.hi ? `${format(domain.hi, { compact: true })}+` : format(priceRange[1], { compact: true })}</span>
        </div>
        <Slider
          min={domain.lo}
          max={domain.hi}
          step={25000}
          value={priceRange}
          onValueChange={(v) => {
            if (v.length >= 2) setPriceRange([v[0], v[v.length - 1]]);
          }}
          aria-label="Offering price range"
        />
      </div>

      {/* Yield */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Minimum Net Yield
          </Label>
          <span className="rounded-lg bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-500 dark:text-emerald-400">
            {minYield.toFixed(1)}%
          </span>
        </div>
        <Slider
          min={0}
          max={12}
          step={0.5}
          value={[minYield]}
          onValueChange={(v) => setMinYield(v[0] ?? 0)}
          aria-label="Minimum net yield"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Any yield</span>
          <span>12%+</span>
        </div>
      </div>

      {/* Fractional switch */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-background/40 p-3.5">
        <div>
          <Label htmlFor="fractional-switch" className="cursor-pointer text-sm font-semibold">
            Fractional Shares Only
          </Label>
          <p className="text-[11px] text-muted-foreground">Hide full-ownership-only buildings</p>
        </div>
        <Switch
          id="fractional-switch"
          checked={fractionalOnly}
          onCheckedChange={setFractionalOnly}
        />
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={resetFilters}
        disabled={activeFilterCount === 0}
      >
        <RotateCcw className="mr-2 h-3.5 w-3.5" /> Reset Filters
      </Button>
    </div>
  );

  return (
    <div>
      {/* Compact dark header */}
      <section className="relative overflow-hidden bg-navy-950 pb-28 pt-12 text-white sm:pb-32 sm:pt-16">
        <div className="absolute inset-0 bg-hero-radial opacity-80" />
        <div className="absolute inset-0 bg-grid-subtle opacity-60" />
        <div className="container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-gold-300">
                <Building2 className="h-3.5 w-3.5" /> 11 Cities · {properties.length} Live Opportunities
              </div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Find your next <span className="text-gradient-gold">income asset</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
                Search, filter and compare institutional-grade apartments, villas and commercial
                buildings. Buy fractional shares or the whole property — all in Demo Mode.
              </p>
            </div>

            <div className="w-full max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gold-300" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by city, building name, neighbourhood..."
                  aria-label="Search properties"
                  className="h-14 rounded-2xl border-white/15 bg-white/10 pl-12 pr-12 text-base text-white placeholder:text-slate-400 focus-visible:ring-gold-400/60"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container -mt-16 pb-24 sm:-mt-20">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
          {/* Desktop filter sidebar */}
          <aside className="hidden lg:block">
            <div className="glass-card sticky top-32 rounded-3xl p-6">
              <div className="mb-6 flex items-center justify-between border-b border-border/60 pb-4">
                <h2 className="flex items-center gap-2 font-display text-base font-bold">
                  <SlidersHorizontal className="h-4 w-4 text-gold-ink" /> Filters
                </h2>
                {activeFilterCount > 0 && (
                  <Badge variant="default">{activeFilterCount}</Badge>
                )}
              </div>
              {filterControls}
            </div>
          </aside>

          {/* Main listing area */}
          <div>
            {/* Toolbar */}
            <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 sm:p-4">
              <div className="flex items-center gap-3">
                <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="lg:hidden h-10">
                      <Filter className="mr-1.5 h-3.5 w-3.5" /> Filters
                      {activeFilterCount > 0 && (
                        <span className="ml-1.5 rounded-full bg-gold-400 px-1.5 text-[10px] font-bold text-navy-950">
                          {activeFilterCount}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[320px] overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>Filter Opportunities</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">{filterControls}</div>
                  </SheetContent>
                </Sheet>

                <div className="text-sm">
                  <span className="font-bold text-foreground">{filtered.length}</span>{" "}
                  <span className="text-muted-foreground">
                    of {properties.length} {filtered.length === 1 ? "property" : "properties"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="h-10 w-[180px] bg-background/60 text-xs font-semibold" aria-label="Sort properties">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured first</SelectItem>
                    <SelectItem value="yield-desc">Highest yield</SelectItem>
                    <SelectItem value="price-asc">Price: low to high</SelectItem>
                    <SelectItem value="price-desc">Price: high to low</SelectItem>
                    <SelectItem value="share-price">Lowest share price</SelectItem>
                    <SelectItem value="newest">Newest listings</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center rounded-xl border border-border bg-background/60 p-1">
                  {[
                    { id: "grid" as const, icon: LayoutGrid, label: "Grid view" },
                    { id: "list" as const, icon: List, label: "List view" },
                    { id: "map" as const, icon: MapIcon, label: "Map view" },
                  ].map((v) => {
                    const Icon = v.icon;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setView(v.id)}
                        title={v.label}
                        aria-label={v.label}
                        className={cn(
                          "flex h-8 w-9 items-center justify-center rounded-lg transition-all",
                          view === v.id
                            ? "bg-gold-gradient text-navy-950 shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeFilterCount > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
                {city !== "ALL" && (
                  <button
                    onClick={() => setCity("ALL")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 px-3 py-1 font-semibold text-gold-ink hover:bg-gold-400/25"
                  >
                    {city} <X className="h-3 w-3" />
                  </button>
                )}
                {type !== "ALL" && (
                  <button
                    onClick={() => setType("ALL")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 px-3 py-1 font-semibold text-gold-ink hover:bg-gold-400/25"
                  >
                    {PROPERTY_TYPE_LABELS[type as PropertyType]} <X className="h-3 w-3" />
                  </button>
                )}
                {minYield > 0 && (
                  <button
                    onClick={() => setMinYield(0)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-500 dark:text-emerald-400 hover:bg-emerald-500/25"
                  >
                    Yield ≥ {minYield}% <X className="h-3 w-3" />
                  </button>
                )}
                {fractionalOnly && (
                  <button
                    onClick={() => setFractionalOnly(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 px-3 py-1 font-semibold text-gold-ink hover:bg-gold-400/25"
                  >
                    Fractional only <X className="h-3 w-3" />
                  </button>
                )}
                {(priceRange[0] > domain.lo || priceRange[1] < domain.hi) && (
                  <button
                    onClick={() => setPriceRange([domain.lo, domain.hi])}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 px-3 py-1 font-semibold text-gold-ink hover:bg-gold-400/25"
                  >
                    {format(priceRange[0], { compact: true })} – {format(priceRange[1], { compact: true })}
                    <X className="h-3 w-3" />
                  </button>
                )}
                <button
                  onClick={resetFilters}
                  className="ml-1 text-muted-foreground underline underline-offset-2 hover:text-foreground"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Results */}
            {filtered.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center">
                <Building2 className="mx-auto h-12 w-12 text-muted-foreground/40" />
                <h3 className="mt-4 font-display text-xl font-bold">No properties match your filters</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try widening your price range, lowering the minimum yield or clearing city filters.
                </p>
                <Button className="mt-6" onClick={resetFilters}>
                  Reset All Filters
                </Button>
              </div>
            ) : view === "map" ? (
              <div className="space-y-8">
                <div className="overflow-hidden rounded-3xl border border-border shadow-glass">
                  <ExploreMap properties={filtered} className="h-[540px] w-full sm:h-[600px]" />
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((p) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              </div>
            ) : view === "list" ? (
              <div className="space-y-5">
                {filtered.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.3) }}
                  >
                    <PropertyCard property={p} view="list" />
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.25) }}
                  >
                    <PropertyCard property={p} priority={idx < 3} />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Map prompt when in grid/list */}
            {view !== "map" && filtered.length > 0 && (
              <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-gold-400/20 bg-gradient-to-r from-gold-400/10 via-transparent to-gold-400/5 p-6 sm:flex-row">
                <div>
                  <h3 className="font-display text-base font-bold">See these properties on the map</h3>
                  <p className="text-xs text-muted-foreground">
                    Explore locations, yield badges and neighbourhood details across continents.
                  </p>
                </div>
                <Button variant="outline-gold" onClick={() => setView("map")}>
                  <MapIcon className="mr-1.5 h-4 w-4" /> Open Interactive Map
                </Button>
              </div>
            )}

            <div className="mt-8 text-center text-xs text-muted-foreground">
              Can&apos;t decide between two deals? Use the scale icon on any card or visit{" "}
              <Link href="/compare" className="font-semibold text-gold-ink hover:underline">
                Property Comparison
              </Link>
              .
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
