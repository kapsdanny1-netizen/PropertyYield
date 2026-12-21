import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";
import {
  buildIncomeChartSeries,
  buildPortfolioTimeline,
  computePortfolioSummary,
  enrichHoldings,
} from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const { user } = auth;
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
    return NextResponse.json({
      ...portfolio,
      summary,
      enrichedHoldings: enrichHoldings(portfolio.holdings, properties),
      incomeSeries: buildIncomeChartSeries(
        portfolio.incomePayments,
        summary.projectedMonthlyIncome,
        12
      ),
      timeline: buildPortfolioTimeline(portfolio.holdings, summary.currentValue, 12),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
