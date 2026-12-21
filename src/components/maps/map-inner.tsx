"use client";
import "leaflet/dist/leaflet.css";

import { useEffect, useRef, useState } from "react";
import { Layers } from "lucide-react";
import type { Property } from "@/types";
import { formatCurrency } from "@/lib/currency";
import { createBlueprintGridLayer } from "./blueprint-layer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MapPointItem {
  id: string;
  slug: string;
  title: string;
  city: string;
  latitude: number;
  longitude: number;
  image: string;
  price: number;
  sharePrice: number;
  expectedYield: number;
}

export function SinglePropertyMapInner({
  latitude,
  longitude,
  title,
  priceLabel,
  className = "h-[420px] w-full rounded-2xl",
}: {
  latitude: number;
  longitude: number;
  title: string;
  priceLabel?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const tileRef = useRef<any>(null);
  const blueprintRef = useRef<any>(null);
  const [onlineTiles, setOnlineTiles] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const LMod = await import("leaflet");
      const L = LMod.default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      const isLight = document.documentElement.classList.contains("light");
      const map = L.map(containerRef.current, {
        center: [latitude, longitude],
        zoom: 14,
        scrollWheelZoom: false,
        zoomControl: true,
      });
      mapRef.current = map;
      L.control.scale({ position: "bottomleft", imperial: false }).addTo(map);

      const bp = new (createBlueprintGridLayer(L, isLight))().addTo(map);
      blueprintRef.current = bp;

      const icon = L.divIcon({
        className: "py-pin py-pin-large",
        html: `<div class="py-pin-pill">${priceLabel || "PropertyYield"}</div><div class="py-pin-arrow"></div>`,
        iconSize: [120, 40],
        iconAnchor: [60, 36],
      });

      L.circle([latitude, longitude], {
        radius: 950,
        color: "rgba(237,176,74,0.35)",
        fillColor: "rgba(237,176,74,0.08)",
        fillOpacity: 1,
        weight: 1.5,
        dashArray: "5 5",
      }).addTo(map);

      L.marker([latitude, longitude], { icon })
        .addTo(map)
        .bindPopup(
          `<div style="padding:14px 16px;min-width:210px"><div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#edb04a;font-weight:700;margin-bottom:4px">Featured Asset</div><div style="font-weight:700;font-size:14px;color:inherit">${title.replace(/[<>&"]/g, "")}</div></div>`
        );

      setTimeout(() => map.invalidateSize(), 120);
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latitude, longitude, title, priceLabel]);

  async function toggleLayer() {
    const LMod = await import("leaflet");
    const L = LMod.default;
    const map = mapRef.current;
    if (!map) return;
    if (!onlineTiles) {
      blueprintRef.current?.remove();
      tileRef.current = L.tileLayer(
        process.env.NEXT_PUBLIC_MAP_TILE_URL ||
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { attribution: "&copy; OpenStreetMap & Carto", maxZoom: 19 }
      ).addTo(map);
      setOnlineTiles(true);
    } else {
      tileRef.current?.remove();
      tileRef.current = null;
      blueprintRef.current?.addTo(map);
      setOnlineTiles(false);
    }
    void L;
  }

  return (
    <div className="relative">
      <div ref={containerRef} className={cn(className, "z-0")} />
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={toggleLayer}
        className="absolute right-3 top-3 z-[500] h-8 gap-1.5 rounded-lg text-xs shadow-lg"
      >
        <Layers className="h-3.5 w-3.5" />
        {onlineTiles ? "Vector Grid" : "Online Tiles"}
      </Button>
    </div>
  );
}

export function ExploreMapInner({
  properties,
  className = "h-[580px] w-full rounded-2xl",
  onPinClick,
}: {
  properties: Property[];
  className?: string;
  onPinClick?: (property: Property) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const markersRef = useRef<Map<string, any>>(new Map());
  const bpRef = useRef<any>(null);
  const tileRef = useRef<any>(null);
  const [onlineTiles, setOnlineTiles] = useState(false);
  const callbackRef = useRef(onPinClick);
  callbackRef.current = onPinClick;

  // Initialize once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const LMod = await import("leaflet");
      const L = LMod.default;
      if (cancelled || !containerRef.current || mapRef.current) return;
      LRef.current = L;
      const isLight = document.documentElement.classList.contains("light");

      const map = L.map(containerRef.current, {
        center: [22, 12],
        zoom: 2.5,
        scrollWheelZoom: true,
        minZoom: 2,
        worldCopyJump: true,
      });
      mapRef.current = map;
      const bp = new (createBlueprintGridLayer(L, isLight))().addTo(map);
      bpRef.current = bp;
      setTimeout(() => map.invalidateSize(), 150);
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync markers whenever properties change
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const L = LRef.current;
      const map = mapRef.current;
      if (!L || !map || cancelled) return;

      for (const [, m] of markersRef.current.entries()) {
        m.remove();
      }
      markersRef.current.clear();

      for (const p of properties) {
        const icon = L.divIcon({
          className: "py-pin",
          html: `<div class="py-pin-pill">$${p.expectedYield}% · ${formatCurrency(
            p.sharePrice,
            "USD",
            { compact: true }
          )}/sh</div><div class="py-pin-arrow"></div>`,
          iconSize: [110, 36],
          iconAnchor: [55, 32],
        });
        const marker = L.marker([p.latitude, p.longitude], { icon }).addTo(map);
        const href = `/properties/${p.slug}`;
        marker.bindPopup(
          `<div style="width:236px;overflow:hidden;border-radius:14px">
             <img src="${p.images[0]}" alt="" style="width:100%;height:112px;object-fit:cover;display:block" />
             <div style="padding:12px">
               <div style="font-size:11px;color:#edb04a;font-weight:700;text-transform:uppercase;letter-spacing:0.06em">${p.city}</div>
               <div style="font-weight:700;font-size:14px;margin:3px 0 8px;color:inherit">${p.title.replace(/[<>&"]/g, "")}</div>
               <div style="display:flex;justify-content:space-between;font-size:12px;color:#94a3b8;margin-bottom:10px"><span>Yield <strong style="color:#34d399">${p.expectedYield}%</strong></span><span>From $${p.minShares * p.sharePrice}</span></div>
               <a href="${href}" style="display:block;text-align:center;background:linear-gradient(135deg,#f7d58a,#edb04a);color:#0b1224;font-weight:700;padding:8px;border-radius:9px;text-decoration:none;font-size:12px">View Property</a>
             </div>
           </div>`
        );
        marker.on("click", () => {
          callbackRef.current?.(p);
        });
        markersRef.current.set(p.id, marker);
      }

      if (properties.length === 1) {
        map.flyTo([properties[0].latitude, properties[0].longitude], 13, { duration: 1.1 });
      } else if (properties.length > 1 && properties.length <= 4) {
        // Only zoom in tightly if properties are geographically close
        const lats = properties.map((p) => p.latitude);
        const lngs = properties.map((p) => p.longitude);
        if (Math.max(...lats) - Math.min(...lats) < 5 && Math.max(...lngs) - Math.min(...lngs) < 8) {
          const bounds = L.latLngBounds(
            properties.map((p) => [p.latitude, p.longitude] as [number, number])
          );
          map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 13, duration: 1.1 });
          return;
        }
      }
    }, 80);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [properties]);

  async function toggleLayer() {
    const L = LRef.current;
    const map = mapRef.current;
    if (!L || !map) return;
    if (!onlineTiles) {
      bpRef.current?.remove();
      tileRef.current = L.tileLayer(
        process.env.NEXT_PUBLIC_MAP_TILE_URL ||
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { attribution: "&copy; OpenStreetMap & Carto", maxZoom: 19 }
      ).addTo(map);
      setOnlineTiles(true);
    } else {
      tileRef.current?.remove();
      tileRef.current = null;
      bpRef.current?.addTo(map);
      setOnlineTiles(false);
    }
  }

  return (
    <div className="relative">
      <div ref={containerRef} className={cn(className, "z-0")} />
      <div className="absolute right-3 top-3 z-[500] flex flex-wrap gap-1.5 max-w-[80%]">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            const map = mapRef.current;
            if (map) map.flyTo([22, 12], 2.5, { duration: 1 });
          }}
          className="h-8 rounded-lg text-xs shadow-lg"
        >
          World
        </Button>
        {[
          { label: "Lagos", lat: 6.4541, lng: 3.438 },
          { label: "London", lat: 51.51, lng: -0.15 },
          { label: "Dubai", lat: 25.08, lng: 55.14 },
          { label: "NYC", lat: 40.716, lng: -74.0 },
        ].map((c) => (
          <Button
            key={c.label}
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              mapRef.current?.flyTo([c.lat, c.lng], 12, { duration: 1 });
            }}
            className="hidden h-8 rounded-lg text-xs shadow-lg sm:inline-flex"
          >
            {c.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={toggleLayer}
          className="h-8 gap-1 rounded-lg text-xs shadow-lg"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{onlineTiles ? "Vector" : "Tiles"}</span>
        </Button>
      </div>
    </div>
  );
}
