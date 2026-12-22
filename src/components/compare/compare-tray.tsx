"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { ArrowRight, Scale, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCompareStore } from "@/store/use-compare";
import { getSeedProperties } from "@/lib/data/seed-properties";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";

const CATALOG = getSeedProperties();

export function CompareTray({ allProperties }: { allProperties?: { id: string; title: string; city: string; images: string[] }[] }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const ids = useCompareStore((s) => s.ids);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);

  const hidden =
    !hydrated ||
    ids.length === 0 ||
    pathname.startsWith("/compare") ||
    pathname.startsWith("/invest");

  const [remoteCatalog, setRemoteCatalog] = React.useState<
    { id: string; slug?: string; title: string; city: string; images: string[] }[]
  >(CATALOG.map((p) => ({ id: p.id, slug: p.slug, title: p.title, city: p.city, images: p.images })));

  React.useEffect(() => {
    if (!hydrated || ids.length === 0) return;
    let active = true;
    fetch("/api/properties", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.properties && Array.isArray(d.properties)) {
          setRemoteCatalog(d.properties);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [hydrated, ids.length > 0]);

  const catalog = remoteCatalog;
  const items = ids
    .map((id) => catalog.find((p) => p.id === id || p.slug === id))
    .filter(Boolean) as { id: string; title: string; city?: string; images: string[] }[];

  return (
    <AnimatePresence>
      {!hidden && items.length > 0 && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className="fixed bottom-4 left-1/2 z-[80] w-[calc(100vw-1.5rem)] max-w-3xl -translate-x-1/2"
        >
          <div className="glass-card flex flex-col gap-3 rounded-2xl bg-card/95 p-3.5 shadow-2xl sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-ink sm:flex">
                <Scale className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="group relative flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 py-1.5 pl-1.5 pr-3"
                  >
                    <div className="relative h-8 w-10 shrink-0 overflow-hidden rounded-lg">
                      <Image src={item.images[0]} alt="" fill className="object-cover" sizes="48px" />
                    </div>
                    <div className="max-w-[110px]">
                      <p className="truncate text-xs font-semibold">{item.title}</p>
                      <p className="truncate text-[10px] text-muted-foreground">{item.city || "Property"}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="ml-1 rounded-md p-0.5 text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${item.title} from comparison`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button variant="ghost" size="sm" onClick={clear} className="gap-1.5 text-xs">
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </Button>
              <Link href="/compare" className="flex-1 sm:flex-none">
                <Button size="sm" className="w-full gap-1.5">
                  Compare ({items.length}) <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
