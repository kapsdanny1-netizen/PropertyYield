import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { requireUser } from "@/lib/session";
import {
  buildAllocationData,
  buildYieldComparisonData,
  computePortfolioSummary,
  enrichHoldings,
} from "@/lib/portfolio";
import { PortfolioClient } from "@/components/portfolio/portfolio-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Portfolio",
  description:
    "Manage your owned properties and shares, track income history and performance, simulate rent payouts and sell shares.",
};

export default async function PortfolioPage() {
  const user = await requireUser("/portfolio");
  const store = getStore();
  const [properties, portfolio] = await Promise.all([
    store.listProperties(),
    store.getPortfolio(user.id),
  ]);

  const enriched = enrichHoldings(portfolio.holdings, properties);
  const summary = computePortfolioSummary(
    portfolio.holdings,
    properties,
    portfolio.walletBalance,
    portfolio.incomePayments
  );

  const allocation = buildAllocationData(enriched).map((a) => ({
    name: a.name,
    value: a.value,
    fill: a.fill,
  }));
  const yieldData = buildYieldComparisonData(enriched);

  return (
    <PortfolioClient
      summary={summary}
      holdings={enriched}
      allocation={allocation}
      yieldData={yieldData}
      incomePayments={[...portfolio.incomePayments].sort(
        (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
      )}
      properties={properties}
    />
  );
}
