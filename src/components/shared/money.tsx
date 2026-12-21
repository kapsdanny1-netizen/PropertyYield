"use client";

import { useMoney } from "@/store/use-currency";

export function Money({
  value,
  compact = false,
  decimals,
  sign = false,
}: {
  value: number;
  compact?: boolean;
  decimals?: number;
  sign?: boolean;
}) {
  const { format } = useMoney();
  return (
    <span className="tab-number">
      {format(value, { compact, decimals, sign })}
    </span>
  );
}
