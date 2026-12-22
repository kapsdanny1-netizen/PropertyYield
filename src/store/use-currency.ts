"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CurrencyCode } from "@/types";
import { formatCurrency } from "@/lib/currency";
import { useHydrated } from "@/hooks/use-hydrated";

interface CurrencyState {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      currency: "USD",
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: "py-currency",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export function useCurrency() {
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const hydrated = useHydrated();
  return hydrated ? storeCurrency : ("USD" as CurrencyCode);
}

export function useMoney() {
  const currency = useCurrency();
  return {
    currency,
    format: (
      amountUSD: number,
      opts?: { compact?: boolean; decimals?: number; sign?: boolean }
    ) => formatCurrency(amountUSD, currency, opts),
  };
}
