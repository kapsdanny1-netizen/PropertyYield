"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus, Scale, Trash2, Trophy, X } from "lucide-react";
import type { Property } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/marketing/marketing-blocks";
import { useCompareStore, MAX_COMPARE } from "@/store/use-compare";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMoney } from "@/store/use-currency";
import { PROPERTY_TYPE_LABELS, cn, formatNumber } from "@/lib/utils";
import { toast } from "sonner";

export function CompareClient({ properties }: { properties: Property[] }) {
  const ids = useCompareStore((s) => s.ids);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
  const toggle = useCompareStore((s) => s.toggle);
  const hydrated = useHydrated();
  const { format } = useMoney();

  const selectedIds = hydrated ? ids : [];
  const items = selectedIds
    .map((id) => properties.find((p) => p.id === id || p.slug === id))
    .filter(Boolean) as Property[];

  const maxYield = items.length ? Math.max(...items.map((p) => p.expectedYield)) : 0;
  const minEntry = items.length
    ? Math.min(
        ...items.map((p) =>
          p.fractionalAvailable ? p.minShares * p.sharePrice : p.sharePrice * p.availableShares
        )
      )
    : 0;
  const maxOccupancy = items.length ? Math.max(...items.map((p) => p.occupancyRate)) : 0;
  const maxAppr = items.length ? Math.max(...items.map((p) => p.appreciationRate)) : 0;

  function addToCompare(id: string) {
    const res = toggle(id);
    if (res === "full") {
      toast.error(`You can compare up to ${MAX_COMPARE} properties at once`);
    } else if (res === "added") {
      toast.success("Added to comparison");
    }
  }

  const rows: {
    label: string;
    render: (p: Property) => React.ReactNode;
    highlight?: boolean;
  }[] = [
    {
      label: "Expected net yield",
      highlight: true,
      render: (p) => (
        <span className="font-display text-lg font-extrabold text-emerald-500 dark:text-emerald-400">
          {p.expectedYield}%
        </span>
      ),
    },
    {
      label: "Total offering price",
      render: (p) => <span className="font-bold">{format(p.price, { compact: p.price >= 2_000_000 })}</span>,
    },
    {
      label: "Share price",
      render: (p) => <span className="font-semibold">{format(p.sharePrice)}</span>,
    },
    {
      label: "Minimum entry ticket",
      highlight: true,
      render: (p) =>
        format(
          p.fractionalAvailable ? p.minShares * p.sharePrice : p.sharePrice * p.availableShares
        ),
    },
    {
      label: "Fractional available",
      render: (p) =>
        p.fractionalAvailable ? (
          <Badge variant="success">Yes · Min {p.minShares} shares</Badge>
        ) : (
          <Badge variant="warning">Full ownership only</Badge>
        ),
    },
    {
      label: "Remaining shares",
      render: (p) => `${formatNumber(p.availableShares)} of ${formatNumber(p.totalShares)}`,
    },
    {
      label: "Projected annual appreciation",
      highlight: true,
      render: (p) => <span className="font-semibold text-gold-ink">+{p.appreciationRate}%</span>,
    },
    {
      label: "Est. total annual return (yield + appreciation)",
      render: (p) => (
        <span className="font-bold text-foreground">
          {(p.expectedYield + p.appreciationRate).toFixed(1)}%
        </span>
      ),
    },
    {
      label: "Occupancy rate",
      highlight: true,
      render: (p) => `${p.occupancyRate}%`,
    },
    {
      label: "Asset type",
      render: (p) => PROPERTY_TYPE_LABELS[p.type],
    },
    {
      label: "Layout / size",
      render: (p) =>
        p.bedrooms > 0
          ? `${p.bedrooms} bed · ${p.bathrooms} bath · ${formatNumber(p.areaSqft)} sq ft`
          : `${p.unitCount} units · ${formatNumber(p.areaSqft)} sq ft`,
    },
    {
      label: "Investor count",
      render: (p) => `${formatNumber(p.investorCount)} co-owners (simulated)`,
    },
  ];

  function isBestCell(p: Property, label: string) {
    if (items.length < 2) return false;
    switch (label) {
      case "Expected net yield":
        return p.expectedYield === maxYield;
      case "Minimum entry ticket":
        return (
          (p.fractionalAvailable ? p.minShares * p.sharePrice : p.sharePrice * p.availableShares) ===
          minEntry
        );
      case "Projected annual appreciation":
        return p.appreciationRate === maxAppr;
      case "Occupancy rate":
        return p.occupancyRate === maxOccupancy;
      default:
        return false;
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Side-by-Side Analysis"
        title={
          <>
            Compare up to <span className="text-gradient-gold">four properties</span>
          </>
        }
        description="Evaluate yields, entry tickets, occupancy and projected appreciation next to each other to build a balanced portfolio."
      />

      <section className="container py-12 sm:py-16">
        {items.length === 0 ? (
          <div className="glass-card mx-auto max-w-xl rounded-3xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-ink">
              <Scale className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">Your comparison list is empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Add properties from the suggestions below, or load our recommended high-yield &amp; blue-chip trio.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                onClick={() => {
                  clear();
                  properties.slice(0, 3).forEach((p) => {
                    // Add directly via store without toast spam
                    useCompareStore.getState().add(p.id);
                  });
                  toast.success("Added 3 curated properties to compare");
                }}
              >
                Load Sample Comparison <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
              <Button variant="outline-gold" asChild>
                <Link href="/properties">Browse Properties</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Comparing <strong className="text-foreground">{items.length}</strong> of {MAX_COMPARE} slots. Gold-tinted badges mark the best value in that row.
              </p>
              <Button variant="ghost" size="sm" onClick={clear} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear comparison
              </Button>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-glass">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="w-56 bg-secondary/30 p-4 text-left align-bottom text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Metric
                    </th>
                    {items.map((p) => (
                      <th key={p.id} className="w-64 border-l border-border/60 p-4 align-top">
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => remove(p.id)}
                            aria-label={`Remove ${p.title}`}
                            className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-red-500"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <Link href={`/properties/${p.slug}`} className="block">
                            <div className="relative h-32 w-full overflow-hidden rounded-xl">
                              <Image
                                src={p.images[0]}
                                alt={p.title}
                                fill
                                className="object-cover"
                                sizes="256px"
                              />
                            </div>
                            <div className="mt-3 text-left">
                              <div className="text-[11px] font-semibold text-gold-ink">
                                {p.city}, {p.country}
                              </div>
                              <div className="mt-0.5 font-display text-sm font-bold leading-snug hover:text-gold-ink">
                                {p.title}
                              </div>
                            </div>
                          </Link>
                        </div>
                      </th>
                    ))}
                    {items.length < MAX_COMPARE && (
                      <th className="border-l border-dashed border-border p-4 align-middle">
                        <div className="text-xs font-semibold text-muted-foreground">
                          Add another property below
                        </div>
                        <Plus className="mx-auto mt-2 h-6 w-6 text-gold-ink/50" />
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={row.label}
                      className={cn(
                        "border-b border-border/60 last:border-b-0",
                        idx % 2 === 0 ? "bg-transparent" : "bg-secondary/20"
                      )}
                    >
                      <td className="bg-secondary/30 px-4 py-4 font-medium text-muted-foreground text-xs sm:text-sm">
                        {row.label}
                      </td>
                      {items.map((p) => {
                        const best = isBestCell(p, row.label);
                        return (
                          <td
                            key={p.id}
                            className={cn(
                              "border-l border-border/60 px-4 py-4 text-center",
                              best && "bg-gold-400/[0.07]"
                            )}
                          >
                            <div className="flex flex-col items-center justify-center gap-1.5">
                              {row.render(p)}
                              {best && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-ink">
                                  <Trophy className="h-2.5 w-2.5" /> Best in set
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                      {items.length < MAX_COMPARE && (
                        <td className="border-l border-dashed border-border/50" />
                      )}
                    </tr>
                  ))}
                  <tr className="bg-secondary/40">
                    <td className="bg-secondary/60 px-4 py-5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Take action
                    </td>
                    {items.map((p) => (
                      <td key={p.id} className="border-l border-border/60 px-4 py-5">
                        <div className="flex flex-col items-stretch gap-2">
                          <Button asChild size="sm" className="w-full">
                            <Link href={`/invest/${p.id}`}>Invest Now</Link>
                          </Button>
                          <Button asChild variant="outline" size="sm" className="w-full">
                            <Link href={`/properties/${p.slug}`}>View Deal</Link>
                          </Button>
                        </div>
                      </td>
                    ))}
                    {items.length < MAX_COMPARE && <td className="border-l border-dashed border-border/50" />}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Suggestions */}
        <div className="mt-16">
          <h2 className="font-display text-xl font-bold sm:text-2xl">Add more properties</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Click &ldquo;Add to compare&rdquo; on any listing to include it in the comparison table above.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {properties.slice(0, 12).map((p) => {
              const inList = selectedIds.includes(p.id);
              return (
                <div key={p.id} className="glass-card flex flex-col overflow-hidden rounded-2xl">
                  <Link href={`/properties/${p.slug}`} className="relative h-36 w-full">
                    <Image src={p.images[0]} alt={p.title} fill className="object-cover" sizes="300px" />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gold-ink">{p.city}</span>
                      <span className="font-bold text-emerald-500 dark:text-emerald-400">{p.expectedYield}%</span>
                    </div>
                    <Link
                      href={`/properties/${p.slug}`}
                      className="mt-1 line-clamp-1 font-display text-sm font-bold hover:text-gold-ink"
                    >
                      {p.title}
                    </Link>
                    <Button
                      size="sm"
                      variant={inList ? "secondary" : "outline-gold"}
                      className="mt-4 w-full"
                      onClick={() => addToCompare(p.id)}
                    >
                      {inList ? "Remove from compare" : "+ Add to compare"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
