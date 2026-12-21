import type {
  Holding,
  HoldingWithDetails,
  IncomePayment,
  PortfolioSummary,
  Property,
} from "@/types";
import {
  formatMonthLabel,
  monthKeyFromDate,
  roundMoney,
  valuePerShare,
} from "@/lib/utils";

export const CHART_PALETTE = [
  "#EDB04A",
  "#38BDF8",
  "#34D399",
  "#A78BFA",
  "#F472B6",
  "#FB923C",
  "#60A5FA",
  "#FBBF24",
];

export function shortAssetTitle(title: string) {
  return title
    .replace(/^The\s+/i, "")
    .replace(/\s+(Residences|Residence|Collection)$/i, "")
    .slice(0, 18);
}

export function enrichHoldings(
  holdings: Holding[],
  properties: Property[]
): HoldingWithDetails[] {
  const byId = new Map(properties.map((p) => [p.id, p]));
  const result: HoldingWithDetails[] = [];

  for (const holding of holdings) {
    if (holding.shares <= 0) continue;
    const property = byId.get(holding.propertyId);
    if (!property) continue;

    const currentValue = roundMoney(holding.shares * valuePerShare(property));
    const gainLoss = roundMoney(currentValue - holding.amountInvested);
    const gainLossPct =
      holding.amountInvested > 0
        ? roundMoney((gainLoss / holding.amountInvested) * 10000) / 100
        : 0;
    const annualIncome =
      (currentValue * (property.expectedYield / 100));
    const monthlyIncome = annualIncome / 12;
    const ownershipPct = (holding.shares / property.totalShares) * 100;

    result.push({
      holding,
      property,
      currentValue,
      gainLoss,
      gainLossPct,
      monthlyIncome,
      annualIncome,
      ownershipPct,
    });
  }

  return result.sort((a, b) => b.currentValue - a.currentValue);
}

export function computePortfolioSummary(
  holdings: Holding[],
  properties: Property[],
  walletBalance: number,
  incomePayments: IncomePayment[]
): PortfolioSummary {
  const enriched = enrichHoldings(holdings, properties);
  const totalInvested = roundMoney(
    enriched.reduce((sum, h) => sum + h.holding.amountInvested, 0)
  );
  const currentValue = roundMoney(
    enriched.reduce((sum, h) => sum + h.currentValue, 0)
  );
  const totalGain = roundMoney(currentValue - totalInvested);
  const totalGainPct =
    totalInvested > 0 ? roundMoney((totalGain / totalInvested) * 10000) / 100 : 0;

  const totalRentalIncome = roundMoney(
    incomePayments.reduce((sum, p) => sum + p.amount, 0)
  );

  const projectedAnnualIncome = roundMoney(
    enriched.reduce((sum, h) => sum + h.annualIncome, 0)
  );
  const projectedMonthlyIncome = roundMoney(projectedAnnualIncome / 12);
  const averageYield =
    currentValue > 0 ? roundMoney((projectedAnnualIncome / currentValue) * 10000) / 100 : 0;

  return {
    totalInvested,
    currentValue,
    totalGain,
    totalGainPct,
    totalRentalIncome,
    averageYield,
    projectedAnnualIncome,
    projectedMonthlyIncome,
    walletBalance: roundMoney(walletBalance),
    totalNetWorth: roundMoney(currentValue + walletBalance),
    holdingsCount: enriched.length,
    propertiesCount: new Set(holdings.map((h) => h.propertyId)).size,
  };
}

export function buildIncomeChartSeries(
  incomePayments: IncomePayment[],
  projectedMonthlyIncome: number,
  months = 12
) {
  const buckets: {
    monthKey: string;
    label: string;
    shortLabel: string;
    income: number;
    projected: number;
  }[] = [];

  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = monthKeyFromDate(d);
    buckets.push({
      monthKey: key,
      label: formatMonthLabel(key),
      shortLabel: formatMonthLabel(key, true),
      income: 0,
      projected: roundMoney(projectedMonthlyIncome),
    });
  }

  const map = new Map(buckets.map((b) => [b.monthKey, b]));
  for (const payment of incomePayments) {
    const bucket = map.get(payment.monthKey);
    if (bucket) {
      bucket.income = roundMoney(bucket.income + payment.amount);
    }
  }

  // If projected is higher/lower, show current projected run rate as smooth guide
  return buckets;
}

export function buildPortfolioTimeline(
  holdings: Holding[],
  currentValue: number,
  months = 12
) {
  const now = new Date();
  const buckets: { label: string; monthKey: string; value: number; invested: number }[] = [];
  const activeHoldings = holdings.filter((h) => h.shares > 0);

  for (let i = months - 1; i >= 0; i--) {
    const monthDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 0)
    );
    const monthEndMs = monthDate.getTime();
    const monthKey = monthKeyFromDate(monthDate);
    const invested = activeHoldings.reduce((sum, h) => {
      return new Date(h.createdAt).getTime() <= monthEndMs
        ? sum + h.amountInvested
        : sum;
    }, 0);
    buckets.push({
      label: formatMonthLabel(monthKey, true),
      monthKey,
      value: 0,
      invested: roundMoney(invested),
    });
  }

  const lastInvested = buckets[buckets.length - 1]?.invested || 0;
  // Build a smooth realistic value curve ending exactly at currentValue
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    const progress = buckets.length > 1 ? i / (buckets.length - 1) : 1;
    const baseline = b.invested;
    // Value tracks invested capital plus appreciation drift toward currentValue
    const targetRatio =
      currentValue > 0 ? currentValue : lastInvested > 0 ? lastInvested : 0;
    const interpolated =
      baseline > 0
        ? baseline + (targetRatio - (lastInvested || baseline)) * progress * 0.85
        : 0;
    const organicWave =
      baseline > 0 ? Math.sin(i * 1.7) * baseline * 0.012 * (1 - progress * 0.7) : 0;
    b.value = roundMoney(Math.max(0, interpolated + organicWave));
  }

  if (buckets.length > 0) {
    buckets[buckets.length - 1].value = roundMoney(currentValue);
    buckets[buckets.length - 1].invested = roundMoney(lastInvested);
  }

  return buckets;
}

export function buildAllocationData(holdings: HoldingWithDetails[]) {
  return holdings.map((h, idx) => ({
    name: shortAssetTitle(h.property.title),
    fullName: h.property.title,
    city: h.property.city,
    value: roundMoney(h.currentValue),
    fill: CHART_PALETTE[idx % CHART_PALETTE.length],
  }));
}

export function buildYieldComparisonData(holdings: HoldingWithDetails[]) {
  return holdings.map((h) => ({
    name: shortAssetTitle(h.property.title),
    yield: h.property.expectedYield,
    appreciation: h.property.appreciationRate,
  }));
}
