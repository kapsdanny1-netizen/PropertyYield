"use client";

import { Check, ChevronDown, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CURRENCIES, CURRENCY_LIST } from "@/lib/currency";
import { useCurrencyStore } from "@/store/use-currency";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

export function CurrencySelector({
  compact = true,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const currency = useCurrencyStore((s) => s.currency);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  const hydrated = useHydrated();
  const active = hydrated ? currency : "USD";
  const meta = CURRENCIES[active];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size={compact ? "sm" : "default"}
          className={cn("gap-1.5 font-semibold", className)}
          title="Display currency (indicative FX conversion)"
        >
          {compact ? (
            <>
              <span aria-hidden="true">{meta.flag}</span>
              <span>{active}</span>
            </>
          ) : (
            <>
              <Coins className="h-4 w-4 text-gold-ink" />
              <span>
                {meta.symbol} · {meta.code} ({meta.name})
              </span>
            </>
          )}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Display Currency</span>
          <span className="text-[10px] font-normal opacity-70">FX Demo</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {CURRENCY_LIST.map((c) => (
          <DropdownMenuItem
            key={c.code}
            onClick={() => setCurrency(c.code)}
            className="justify-between"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">{c.flag}</span>
              <span className="font-medium">{c.code}</span>
              <span className="text-xs text-muted-foreground">{c.name}</span>
            </span>
            {active === c.code && <Check className="h-4 w-4 text-gold-ink" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
