"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { Property } from "@/types";

function MapSkeleton({ label }: { label?: string }) {
  return (
    <div className="flex h-[420px] w-full items-center justify-center rounded-2xl bg-navy-950 relative overflow-hidden border border-border/60">
      <div className="absolute inset-0 bg-grid-subtle opacity-40" />
      <div className="relative flex flex-col items-center gap-3 text-center px-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-300">
          <MapPin className="h-6 w-6 animate-pulse" />
        </div>
        <p className="text-sm font-medium text-slate-300">{label || "Loading interactive map..."}</p>
      </div>
    </div>
  );
}

const SingleMapDynamic = dynamic(
  () => import("./map-inner").then((m) => m.SinglePropertyMapInner),
  { ssr: false, loading: () => <MapSkeleton /> }
);

const ExploreMapDynamic = dynamic(
  () => import("./map-inner").then((m) => m.ExploreMapInner),
  { ssr: false, loading: () => <MapSkeleton label="Loading global property map..." /> }
);

export function PropertyMap(props: {
  latitude: number;
  longitude: number;
  title: string;
  priceLabel?: string;
  className?: string;
}) {
  return <SingleMapDynamic {...props} />;
}

export function ExploreMap(props: {
  properties: Property[];
  className?: string;
  onPinClick?: (p: Property) => void;
}) {
  return <ExploreMapDynamic {...props} />;
}
