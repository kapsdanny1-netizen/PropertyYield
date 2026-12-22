import type { IncomePayment, Property, SafeUser } from "@/types";
import type { PropertyDocument } from "@/types";

export interface VaultDocument {
  id: string;
  title: string;
  category: string;
  summary: string;
  pages: number;
  sizeLabel: string;
  updatedAt: string;
  propertyId?: string;
  propertyTitle?: string;
  propertySlug?: string;
  propertyImage?: string;
  city?: string;
  isPersonal?: boolean;
}

export const DOCUMENT_CATEGORY_LABELS: Record<string, string> = {
  PROSPECTUS: "Prospectus",
  FINANCIAL: "Financial Model",
  LEGAL: "Legal & Structure",
  VALUATION: "Valuation",
  INSURANCE: "Insurance & Risk",
  STATEMENT: "Personal Statement",
  PLATFORM: "Platform Guide",
};

export function buildVaultDocuments(
  properties: Property[],
  user: SafeUser | null,
  incomePayments: IncomePayment[] = []
): VaultDocument[] {
  const docs: VaultDocument[] = [];

  if (user) {
    docs.push(
      {
        id: "stmt_portfolio_valuation",
        title: "Personal Portfolio Valuation Statement",
        category: "STATEMENT",
        summary:
          "Consolidated statement of your holdings, cost basis, simulated current market value and unrealized returns.",
        pages: 4,
        sizeLabel: "124 KB",
        updatedAt: new Date().toISOString(),
        isPersonal: true,
      },
      {
        id: "stmt_rental_income",
        title: "Rental Income Distribution History",
        category: "STATEMENT",
        summary:
          "Chronological record of simulated rental income distributions credited to your virtual wallet.",
        pages: 6,
        sizeLabel: "168 KB",
        updatedAt: new Date().toISOString(),
        isPersonal: true,
      },
      {
        id: "stmt_demo_tax_summary",
        title: "Annual Income Summary (Educational Demo)",
        category: "STATEMENT",
        summary:
          "Illustrative annual rental income summary for portfolio tracking. Not valid for tax filing.",
        pages: 3,
        sizeLabel: "98 KB",
        updatedAt: new Date().toISOString(),
        isPersonal: true,
      }
    );
  }

  docs.push({
    id: "platform_how_it_works",
    title: "PropertyYield Investor Handbook & Demo Guide",
    category: "PLATFORM",
    summary:
      "How fractional and full ownership work, how expected yields are calculated, wallet simulation rules and fee structure.",
    pages: 16,
    sizeLabel: "1.4 MB",
    updatedAt: "2026-12-01T10:00:00.000Z",
    isPersonal: false,
  });

  for (const p of properties) {
    for (const d of p.documents as PropertyDocument[]) {
      docs.push({
        ...d,
        category: d.category,
        propertyId: p.id,
        propertyTitle: p.title,
        propertySlug: p.slug,
        propertyImage: p.images[0],
        city: p.city,
      });
    }
  }

  return docs;
}

export function buildPdfSectionsForDocument(
  doc: VaultDocument,
  context: {
    user?: SafeUser | null;
    holdingsSummary?: {
      totalInvested: number;
      currentValue: number;
      totalRentalIncome: number;
      averageYield: number;
    } | null;
    incomePayments?: IncomePayment[];
  } = {}
): { heading: string; body: string }[] {
  if (doc.category === "STATEMENT") {
    const s = context.holdingsSummary;
    const summaryText = s
      ? `Total Invested: $${s.totalInvested.toLocaleString()}\nSimulated Current Value: $${s.currentValue.toLocaleString()}\nTotal Rental Income Earned: $${s.totalRentalIncome.toLocaleString()}\nWeighted Average Target Yield: ${s.averageYield.toFixed(2)}%`
      : "Portfolio summary available after signing in.";
    const history = (context.incomePayments || [])
      .slice(0, 12)
      .map((p) => `- ${p.paidAt.slice(0, 10)}: $${p.amount.toFixed(2)} from ${p.propertyTitle || "Property"}`)
      .join("\n");

    return [
      {
        heading: "Account Holder & Statement Period",
        body: `Account: ${context.user?.name || "Investor"}\nEmail: ${context.user?.email || "-"}\nStatement Date: ${new Date().toISOString().slice(0, 10)}\nCurrency: USD (Demo ledger currency)`,
      },
      { heading: "Summary Metrics", body: summaryText },
      {
        heading: "Recent Rental Income Credits",
        body: history || "No rental income credits have been recorded yet for this account.",
      },
      {
        heading: "Demo Mode Notice",
        body: "This statement reflects virtual holdings and simulated distributions on the PropertyYield demonstration platform. It is not an official tax document or evidence of real securities ownership.",
      },
    ];
  }

  if (doc.category === "PLATFORM") {
    return [
      {
        heading: "Fractional & Full Ownership",
        body: "On PropertyYield, each asset is assigned a fixed total share count. Fractional purchases allow you to hold a slice of a premium property and receive proportional monthly rental yield. Full ownership acquires all available shares in one block.",
      },
      {
        heading: "How Yields Are Calculated",
        body: "Expected annual yield is the target net rental yield on current property value after estimated operating expenses (maintenance, insurance, service charges and vacancy allowance). Monthly income = investment value multiplied by expected annual yield divided by 12.",
      },
      {
        heading: "Virtual Wallet Rules",
        body: "Every new account starts with $250,000 in virtual capital. You can add simulated funds from your dashboard or checkout whenever your balance is low. Rental distributions are simulated via the Simulate Payout action or by platform administrators.",
      },
    ];
  }

  const propertyDetail = doc.propertyTitle
    ? `Asset: ${doc.propertyTitle}${doc.city ? ` (${doc.city})` : ""}`
    : "PropertyYield Platform Document";

  return [
    {
      heading: "Executive Overview",
      body: `${propertyDetail}\nDocument type: ${DOCUMENT_CATEGORY_LABELS[doc.category] || doc.category}\nLast updated: ${doc.updatedAt.slice(0, 10)}\n\n${doc.summary}`,
    },
    {
      heading: "Key Underwriting Metrics (Simulated)",
      body:
        "Target occupancy assumption: 92% - 99% across curated assets.\nOperating expense allowance: 16% - 26% of gross scheduled rent depending on asset class.\nDistribution frequency: Monthly rental payouts simulated on demand in Demo Mode.\nStructure: Special purpose vehicle shareholding with pro-rata voting and income rights.",
    },
    {
      heading: "Due Diligence & Governance (Demo Illustration)",
      body:
        "In a live production deployment, this document would attach signed appraisal PDFs, title deeds, SPV constitutional documents and audited financial statements via encrypted cloud storage (e.g. Supabase Storage with signed URLs).\n\nPropertyYield replaces external binaries in Demo Mode with dynamically generated, readable PDF summaries.",
    },
  ];
}
