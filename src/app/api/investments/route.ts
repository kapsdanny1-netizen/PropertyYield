import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";
import { computePortfolioSummary, enrichHoldings } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const store = getStore();
    const [properties, portfolio] = await Promise.all([
      store.listProperties(),
      store.getPortfolio(auth.user.id),
    ]);
    return NextResponse.json({
      holdings: enrichHoldings(portfolio.holdings, properties),
      summary: computePortfolioSummary(
        portfolio.holdings,
        properties,
        portfolio.walletBalance,
        portfolio.incomePayments
      ),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;

    const body = await request.json();
    const propertyId = String(body.propertyId || "");
    const mode = body.mode === "FULL" ? "FULL" : "FRACTIONAL";
    const shares = body.shares !== undefined ? Number(body.shares) : undefined;

    const result = await getStore().buyShares({
      userId: auth.user.id,
      propertyId,
      mode,
      shares,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to complete simulated investment");
  }
}
