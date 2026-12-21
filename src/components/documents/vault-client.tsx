"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Download,
  Eye,
  FileBarChart,
  FileCheck2,
  FileText,
  Landmark,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { VaultDocument } from "@/lib/documents";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/documents";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/marketing/marketing-blocks";
import { formatDate, cn } from "@/lib/utils";

const CATEGORY_STYLES: Record<string, string> = {
  STATEMENT: "bg-gold-400/15 text-gold-ink border-gold-400/30",
  PROSPECTUS: "bg-blue-500/15 text-blue-500 dark:text-blue-300",
  FINANCIAL: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  VALUATION: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
  LEGAL: "bg-violet-500/15 text-violet-600 dark:text-violet-300",
  INSURANCE: "bg-pink-500/15 text-pink-500",
  PLATFORM: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
};

function catIcon(cat: string) {
  switch (cat) {
    case "STATEMENT":
      return FileBarChart;
    case "PROSPECTUS":
      return FileText;
    case "FINANCIAL":
      return FileBarChart;
    case "VALUATION":
      return Landmark;
    case "LEGAL":
      return FileCheck2;
    default:
      return ShieldCheck;
  }
}

export function VaultClient({
  documents,
  isAuthenticated,
}: {
  documents: VaultDocument[];
  isAuthenticated: boolean;
}) {
  const [filter, setFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState<VaultDocument | null>(null);

  const presentCategories = useMemo(() => {
    const set = new Set(documents.map((d) => d.category));
    return ["ALL", ...Array.from(set)];
  }, [documents]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return documents.filter((d) => {
      if (filter !== "ALL" && d.category !== filter) return false;
      if (
        term &&
        ![d.title, d.summary, d.propertyTitle || "", d.city || ""]
          .join(" ")
          .toLowerCase()
          .includes(term)
      )
        return false;
      return true;
    });
  }, [documents, filter, q]);

  return (
    <div>
      <PageHeader
        eyebrow="PropertyYield Vault"
        title={
          <>
            Document <span className="text-gradient-gold">Vault</span>
          </>
        }
        description="Your centralized library of investment memorandums, independent valuations, SPV legal summaries and personal portfolio statements — all as real downloadable PDFs."
      >
        <div className="relative mx-auto max-w-lg">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-300" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search documents, properties or cities..."
            aria-label="Search vault documents"
            className="h-12 rounded-2xl border-white/15 bg-white/10 pl-11 text-white placeholder:text-slate-400"
          />
        </div>
      </PageHeader>

      <section className="container py-12">
        {!isAuthenticated && (
          <div className="glass-card mb-8 flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-ink">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold sm:text-base">Unlock your personal statements</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sign in to generate personal Portfolio Valuation, Rental Income and Annual Summary PDFs pre-filled with your holdings.
                </p>
              </div>
            </div>
            <Button size="sm" asChild>
              <Link href="/login">Sign In Free</Link>
            </Button>
          </div>
        )}

        {/* Filter pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          {presentCategories.map((cat) => {
            const count =
              cat === "ALL"
                ? documents.length
                : documents.filter((d) => d.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition-all",
                  filter === cat
                    ? "bg-gold-gradient text-navy-950 shadow-gold"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {cat === "ALL" ? "All Documents" : DOCUMENT_CATEGORY_LABELS[cat] || cat}{" "}
                <span className="ml-1 opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="mt-4 font-semibold">No documents match your search</p>
            <Button variant="link" onClick={() => { setQ(""); setFilter("ALL"); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => {
              const Icon = catIcon(doc.category);
              return (
                <div key={doc.id} className="glass-card flex flex-col rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:border-gold-400/30">
                  {doc.propertyImage ? (
                    <div className="relative mb-4 h-36 w-full overflow-hidden rounded-2xl">
                      <Image src={doc.propertyImage} alt={doc.propertyTitle || doc.title} fill className="object-cover" sizes="400px" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="absolute bottom-2.5 left-3 text-xs font-bold text-white">
                        {doc.propertyTitle}
                      </span>
                    </div>
                  ) : (
                    <div className="mb-4 flex h-36 items-center justify-center rounded-2xl bg-navy-950 text-gold-300 relative overflow-hidden">
                      <div className="absolute inset-0 bg-grid-subtle opacity-40" />
                      <Icon className="h-12 w-12 relative" />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        CATEGORY_STYLES[doc.category] || "bg-secondary text-muted-foreground"
                      )}
                    >
                      {DOCUMENT_CATEGORY_LABELS[doc.category] || doc.category}
                    </span>
                    {doc.category === "STATEMENT" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gold-ink">
                        <Sparkles className="h-2.5 w-2.5" /> Personal
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-base font-bold leading-snug">{doc.title}</h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-muted-foreground">
                    {doc.summary}
                  </p>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/60 pt-3">
                    <span>{doc.pages} pages (ref.) · {doc.sizeLabel}</span>
                    <span>{formatDate(doc.updatedAt)}</span>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => setPreview(doc)}>
                      <Eye className="mr-1 h-3.5 w-3.5" /> Preview
                    </Button>
                    <Button size="sm" className="flex-1" asChild>
                      <a href={`/api/documents/download?docId=${encodeURIComponent(doc.id)}`} download>
                        <Download className="mr-1 h-3.5 w-3.5" /> PDF
                      </a>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Dialog open={Boolean(preview)} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-xl rounded-3xl">
          {preview && (
            <>
              <DialogHeader>
                <span
                  className={cn(
                    "mb-2 inline-flex w-fit rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    CATEGORY_STYLES[preview.category] || "bg-secondary"
                  )}
                >
                  {DOCUMENT_CATEGORY_LABELS[preview.category] || preview.category}
                </span>
                <DialogTitle className="text-xl">{preview.title}</DialogTitle>
                <DialogDescription>{preview.summary}</DialogDescription>
              </DialogHeader>

              <div className="rounded-2xl border border-border bg-secondary/30 p-5 text-xs leading-relaxed space-y-4">
                <div className="flex justify-between border-b border-border pb-3 text-[11px] text-muted-foreground">
                  <span>PropertyYield · Branded PDF Report</span>
                  <span>{preview.pages} reference pages</span>
                </div>
                <div>
                  <h4 className="font-bold text-foreground">What this PDF includes</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                    <li>{preview.summary}</li>
                    <li>PropertyYield official branding, reference codes and Demo Mode disclosure.</li>
                    {preview.category === "STATEMENT" ? (
                      <li>Live figures from your holdings, cost basis, unrealized returns and latest 12 rental payouts.</li>
                    ) : (
                      <li>Underwriting benchmarks on occupancy, operating expense ratios and monthly distribution structure.</li>
                    )}
                  </ul>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Generated on demand by the PropertyYield document engine in <code className="font-mono">/api/documents/download</code>.
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setPreview(null)}>Close</Button>
                <Button asChild>
                  <a href={`/api/documents/download?docId=${encodeURIComponent(preview.id)}`} download>
                    <Download className="mr-1.5 h-4 w-4" /> Download PDF
                  </a>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
