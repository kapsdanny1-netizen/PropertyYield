import type { CurrencyCode } from "@/types";

export interface CurrencyMeta {
  code: CurrencyCode;
  name: string;
  symbol: string;
  flag: string;
  locale: string;
  rateFromUSD: number;
}

/**
 * Indicative fixed FX rates used for multi-currency display readiness.
 * Canonical ledger values are always stored in USD; conversion happens on display.
 */
export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    flag: "🇺🇸",
    locale: "en-US",
    rateFromUSD: 1,
  },
  EUR: {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    flag: "🇪🇺",
    locale: "de-DE",
    rateFromUSD: 0.92,
  },
  GBP: {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    flag: "🇬🇧",
    locale: "en-GB",
    rateFromUSD: 0.79,
  },
  NGN: {
    code: "NGN",
    name: "Nigerian Naira",
    symbol: "₦",
    flag: "🇳🇬",
    locale: "en-NG",
    rateFromUSD: 1585,
  },
  AED: {
    code: "AED",
    name: "UAE Dirham",
    symbol: "AED",
    flag: "🇦🇪",
    locale: "en-AE",
    rateFromUSD: 3.6725,
  },
  ZAR: {
    code: "ZAR",
    name: "South African Rand",
    symbol: "R",
    flag: "🇿🇦",
    locale: "en-ZA",
    rateFromUSD: 17.85,
  },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === "string" && value in CURRENCIES;
}

export function convertFromUSD(amountUSD: number, currency: CurrencyCode) {
  return amountUSD * (CURRENCIES[currency]?.rateFromUSD ?? 1);
}

export function convertToUSD(amountLocal: number, currency: CurrencyCode) {
  return amountLocal / (CURRENCIES[currency]?.rateFromUSD ?? 1);
}

export function formatCurrency(
  amountUSD: number,
  currency: CurrencyCode = "USD",
  options: { compact?: boolean; decimals?: number; sign?: boolean } = {}
) {
  const meta = CURRENCIES[currency] ?? CURRENCIES.USD;
  const converted = convertFromUSD(amountUSD, currency);
  const abs = Math.abs(converted);

  if (options.compact) {
    let compactStr: string;
    if (abs >= 1_000_000_000) {
      compactStr = `${(abs / 1_000_000_000).toFixed(abs >= 10_000_000_000 ? 1 : 2).replace(/\.0+$/, "")}B`;
    } else if (abs >= 1_000_000) {
      compactStr = `${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2).replace(/\.0+$/, "")}M`;
    } else if (abs >= 10_000) {
      compactStr = `${(abs / 1_000).toFixed(0)}K`;
    } else {
      compactStr = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
      }).format(abs);
    }
    const sign = converted < 0 ? "-" : options.sign && converted > 0 ? "+" : "";
    if (currency === "AED") return `${sign}AED ${compactStr}`;
    return `${sign}${meta.symbol}${compactStr}`;
  }

  const decimals =
    options.decimals !== undefined
      ? options.decimals
      : currency === "NGN" || currency === "ZAR"
        ? 0
        : abs < 100 && abs % 1 !== 0
          ? 2
          : 0;

  const sign = converted < 0 ? "-" : options.sign && converted > 0 ? "+" : "";
  const formattedNumber = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);

  if (currency === "AED") return `${sign}AED ${formattedNumber}`;
  return `${sign}${meta.symbol}${formattedNumber}`;
}
