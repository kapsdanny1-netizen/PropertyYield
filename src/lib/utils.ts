import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { PropertyType } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatPercent(
  value: number,
  options: { decimals?: number; showPlus?: boolean } = {}
) {
  const decimals = options.decimals ?? 2;
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  if (value < 0) return `-${formatted}%`;
  return options.showPlus && value > 0 ? `+${formatted}%` : `${formatted}%`;
}

export function formatNumber(value: number, decimals = 0) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Deterministic UTC-based date formatting so server and client render
 * identical strings (avoids hydration mismatches across timezones).
 */
export function formatDate(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function formatMonthLabel(monthKey: string, short = false) {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const yearShort = yearStr?.slice(-2) ?? "";
  if (short) return `${MONTHS[monthIdx]} '${yearShort}`;
  return `${MONTHS[monthIdx]} ${yearStr}`;
}

export function monthKeyFromDate(d: Date) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function formatRelativeTime(iso: string, nowMs?: number) {
  const now = nowMs ?? Date.now();
  const then = new Date(iso).getTime();
  const diffSec = Math.max(0, Math.round((now - then) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  APARTMENT: "Apartment",
  VILLA: "Villa",
  PENTHOUSE: "Penthouse",
  TOWNHOUSE: "Townhouse",
  COMMERCIAL: "Commercial",
};

export function fundingPercent(property: {
  totalShares: number;
  availableShares: number;
}) {
  if (property.totalShares <= 0) return 0;
  const funded =
    ((property.totalShares - property.availableShares) / property.totalShares) *
    100;
  return Math.round(Math.min(100, Math.max(0, funded)) * 10) / 10;
}

export function currentPropertyValue(property: {
  price: number;
  valuationMultiplier: number;
}) {
  return Math.round(property.price * property.valuationMultiplier);
}

export function valuePerShare(property: {
  sharePrice: number;
  valuationMultiplier: number;
}) {
  return property.sharePrice * property.valuationMultiplier;
}

export function calcMonthlyIncomeForShares(
  shares: number,
  property: { sharePrice: number; expectedYield: number }
) {
  return (shares * property.sharePrice * (property.expectedYield / 100)) / 12;
}

export function makeReference(prefix = "PY") {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const stamp = Date.now().toString(36).slice(-5).toUpperCase();
  return `${prefix}-${stamp}${rand}`.slice(0, 14);
}
