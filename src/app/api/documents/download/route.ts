import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getStore } from "@/lib/store";
import { computePortfolioSummary } from "@/lib/portfolio";
import {
  buildPdfSectionsForDocument,
  buildVaultDocuments,
} from "@/lib/documents";
import { generateBrandedPdf } from "@/lib/pdf";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const docId = searchParams.get("docId") || "";

    const user = await getCurrentUser();
    const store = getStore();
    const properties = await store.listProperties();
    const incomePayments = user ? await store.getIncomePayments(user.id) : [];
    const docs = buildVaultDocuments(properties, user, incomePayments);
    const doc = docs.find((d) => d.id === docId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found or sign-in required." }, { status: user ? 404 : 401 });
    }
    if (doc.isPersonal && !user) {
      return NextResponse.json({ error: "Please sign in to download your personal statements." }, { status: 401 });
    }

    let summary = null;
    if (user) {
      const portfolio = await store.getPortfolio(user.id);
      summary = computePortfolioSummary(
        portfolio.holdings,
        properties,
        portfolio.walletBalance,
        portfolio.incomePayments
      );
    }

    const sections = buildPdfSectionsForDocument(doc, {
      user,
      holdingsSummary: summary,
      incomePayments,
    });

    const pdf = generateBrandedPdf({
      title: doc.title,
      subtitle: doc.propertyTitle ? `${doc.propertyTitle} - Document Vault` : "PropertyYield Investor Document",
      metaLines: [
        `Category: ${doc.category}`,
        `Pages: ${doc.pages} (simulated reference length)   |   Generated: ${new Date().toISOString().slice(0, 10)}`,
        user ? `Prepared for: ${user.name} (${user.email})` : "Prepared for: Prospective Investor",
      ],
      sections,
    });

    const filename =
      doc.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 64) || "propertyyield-document";

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[documents/download]", err);
    return NextResponse.json({ error: "Could not generate document" }, { status: 500 });
  }
}
