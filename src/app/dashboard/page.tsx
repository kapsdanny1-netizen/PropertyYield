import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { requireUser } from "@/lib/session";
import {
  buildIncomeChartSeries,
  buildPortfolioTimeline,
  computePortfolioSummary,
  enrichHoldings,
} from "@/lib/portfolio";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Investor Dashboard",
  description: "Track total invested, portfolio value, rental income, average yield and recent activity.",
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const store = getStore();
  const [properties, portfolio] = await Promise.all([
    store.listProperties(),
    store.getPortfolio(user.id),
  ]);

  const summary = computePortfolioSummary(
    portfolio.holdings,
    properties,
    portfolio.walletBalance,
    portfolio.incomePayments
  );
  const enriched = enrichHoldings(portfolio.holdings, properties);
  const incomeSeries = buildIncomeChartSeries(
    portfolio.incomePayments,
    summary.projectedMonthlyIncome,
    12
  );
  const timeline = buildPortfolioTimeline(portfolio.holdings, summary.currentValue, 12);
  const recommended = properties
    .filter(
      (p) =>
        p.fractionalAvailable &&
        !portfolio.holdings.some((h) => h.propertyId === p.id && h.shares > 0)
    )
    .sort((a, b) => b.expectedYield - a.expectedYield)
    .slice(0, 3);

  return (
    <DashboardClient
      userName={user.name}
      summary={summary}
      enrichedHoldings={enriched}
      incomeSeries={incomeSeries}
      timeline={timeline}
      transactions={portfolio.transactions.slice(0, 8)}
      incomePayments={portfolio.incomePayments.slice(0, 6)}
      recommended={recommended}
    />
  );
}
