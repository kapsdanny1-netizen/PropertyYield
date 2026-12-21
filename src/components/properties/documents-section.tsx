"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Eye, FileText, Lock, ShieldCheck } from "lucide-react";
import type { PropertyDocument } from "@/types";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/documents";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";

export function PropertyDocumentsSection({
  documents,
  isAuthenticated,
}: {
  documents: PropertyDocument[];
  isAuthenticated: boolean;
}) {
  const [previewDoc, setPreviewDoc] = useState<PropertyDocument | null>(null);
  const [filter, setFilter] = useState<string>("ALL");

  const categories = ["ALL", ...Array.from(new Set(documents.map((d) => d.category)))];
  const shown = filter === "ALL" ? documents : documents.filter((d) => d.category === filter);

  return (
    <div id="documents" className="scroll-mt-32">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">Documents & Due Diligence</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Preview and download real, branded PDF memos generated instantly for this property.
          </p>
        </div>
        <Link href="/documents" className="text-xs font-semibold text-gold-ink hover:underline">
          Open Document Vault →
        </Link>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === cat
                ? "bg-gold-gradient text-navy-950"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {cat === "ALL" ? "All Documents" : DOCUMENT_CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map((doc) => (
          <div
            key={doc.id}
            className="glass-card flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-gold-400/35"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-ink">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <Badge variant="secondary" className="mb-1.5 text-[10px]">
                  {DOCUMENT_CATEGORY_LABELS[doc.category] || doc.category}
                </Badge>
                <h3 className="font-display text-sm font-bold leading-snug">{doc.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {doc.summary}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
              <span className="text-[11px] text-muted-foreground">
                PDF · {doc.sizeLabel} · Updated {formatDate(doc.updatedAt)}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setPreviewDoc(doc)}>
                  <Eye className="mr-1 h-3.5 w-3.5" /> Preview
                </Button>
                <Button size="sm" asChild>
                  <a href={`/api/documents/download?docId=${encodeURIComponent(doc.id)}`} download>
                    <Download className="mr-1 h-3.5 w-3.5" /> PDF
                  </a>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!isAuthenticated && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-gold-ink" /> Sign in to unlock personal portfolio and rental income statements too.
          </span>
          <Link href="/login" className="font-semibold text-gold-ink hover:underline">
            Sign in free →
          </Link>
        </div>
      )}

      <Dialog open={Boolean(previewDoc)} onOpenChange={(o) => !o && setPreviewDoc(null)}>
        <DialogContent className="max-w-xl rounded-3xl">
          {previewDoc && (
            <>
              <DialogHeader>
                <Badge variant="default" className="mb-2 w-fit">
                  {DOCUMENT_CATEGORY_LABELS[previewDoc.category] || previewDoc.category}
                </Badge>
                <DialogTitle className="text-xl">{previewDoc.title}</DialogTitle>
                <DialogDescription>{previewDoc.summary}</DialogDescription>
              </DialogHeader>

              <div className="rounded-2xl border border-border bg-secondary/30 p-5 text-xs leading-relaxed space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div>
                    <div className="font-display text-sm font-extrabold">PropertyYield Due Diligence Pack</div>
                    <div className="text-[11px] text-muted-foreground">
                      Updated {formatDate(previewDoc.updatedAt)} · Reference {previewDoc.pages} pp.
                    </div>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-gold-ink" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">1. Executive Overview</h4>
                  <p className="mt-1 text-muted-foreground">{previewDoc.summary}</p>
                </div>
                <div>
                  <h4 className="font-bold text-foreground">2. Structure & Income Rights</h4>
                  <p className="mt-1 text-muted-foreground">
                    Investors hold pro-rata shares in the dedicated Special Purpose Vehicle (SPV) associated with this offering. Net distributable rental income is calculated after deducting property operating expenses and management fees, then distributed monthly on a per-share basis.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-foreground">3. Demo Mode Disclaimer</h4>
                  <p className="mt-1 text-muted-foreground">
                    This document is a dynamically generated summary in PropertyYield&apos;s simulated environment and does not represent an offer of real securities.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setPreviewDoc(null)}>
                  Close
                </Button>
                <Button asChild>
                  <a href={`/api/documents/download?docId=${encodeURIComponent(previewDoc.id)}`} download>
                    <Download className="mr-1.5 h-4 w-4" /> Download Full PDF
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
