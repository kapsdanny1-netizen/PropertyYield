"use client";

import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import type { Property } from "@/types";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/marketing/marketing-blocks";
import { PropertyCard } from "@/components/properties/property-card";
import { useWishlistStore } from "@/store/use-wishlist";
import { useHydrated } from "@/hooks/use-hydrated";

export function WishlistClient({ properties }: { properties: Property[] }) {
  const ids = useWishlistStore((s) => s.ids);
  const setIds = useWishlistStore((s) => s.setIds);
  const hydrated = useHydrated();

  const savedIds = hydrated ? ids : [];
  const saved = savedIds
    .map((id) => properties.find((p) => p.id === id || p.slug === id))
    .filter(Boolean) as Property[];

  const suggestions = properties.filter((p) => !savedIds.includes(p.id)).slice(0, 3);

  function clearWishlist() {
    setIds([]);
    if (typeof window !== "undefined") {
      fetch("/api/wishlist", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyIds: [] }),
      }).catch(() => {});
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Saved for Later"
        title={
          <>
            Your <span className="text-gradient-gold">wishlist</span>
          </>
        }
        description="Bookmark properties to monitor yields, funding progress and documents. Your wishlist syncs with your account when signed in."
      >
        {saved.length > 0 && (
          <Button variant="glass" size="sm" onClick={clearWishlist}>
            Clear wishlist
          </Button>
        )}
      </PageHeader>

      <section className="container py-14">
        {saved.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {saved.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="glass-card mx-auto max-w-lg rounded-3xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-ink">
              <Heart className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">Nothing saved yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Tap the heart icon on any property card to save it here for later comparison and investment.
            </p>
            <Button asChild className="mt-6">
              <Link href="/properties">Explore Properties</Link>
            </Button>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="mt-20">
            <div className="mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-gold-ink" />
              <h2 className="font-display text-xl font-bold">Popular opportunities to watch</h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {suggestions.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
