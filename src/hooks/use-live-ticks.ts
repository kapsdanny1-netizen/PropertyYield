"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Simulated real-time portfolio valuation ticks.
 * Returns a gently fluctuating current value close to `baseValue` plus the last tick delta.
 */
export function useLiveTicks(baseValue: number, enabled = true) {
  const [delta, setDelta] = useState(0);
  const [lastMove, setLastMove] = useState<number>(0);
  const ref = useRef(baseValue);
  ref.current = baseValue;

  useEffect(() => {
    if (!enabled) {
      setDelta(0);
      return;
    }
    const interval = setInterval(() => {
      const b = ref.current;
      if (b <= 0) return;
      const step = b * (Math.random() * 0.0014 - 0.00065);
      setLastMove(step);
      setDelta((prev) => {
        const next = prev * 0.92 + step;
        return Math.abs(next) < b * 0.008 ? next : next * 0.5;
      });
    }, 2800);
    return () => clearInterval(interval);
  }, [enabled]);

  return { value: baseValue + (enabled ? delta : 0), lastMove, delta };
}
