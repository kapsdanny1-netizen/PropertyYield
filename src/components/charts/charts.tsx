"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from "recharts";
import { useHydrated } from "@/hooks/use-hydrated";
import { Skeleton } from "@/components/ui/skeleton";

function ChartFrame({
  height = 300,
  children,
}: {
  height?: number;
  children: React.ReactNode;
}) {
  const hydrated = useHydrated();
  if (!hydrated) return <Skeleton className="w-full" style={{ height }} />;
  return (
    <div style={{ width: "100%", height }} className="select-none">
      <ResponsiveContainer width="100%" height="100%">
        {children as React.ReactElement}
      </ResponsiveContainer>
    </div>
  );
}

function GlassTooltip({
  active,
  payload,
  label,
  formatValue,
  labelKey,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  formatValue?: (v: number) => string;
  labelKey?: string;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-gold-400/25 bg-navy-900/95 px-3.5 py-3 text-xs text-white shadow-2xl backdrop-blur-xl min-w-[160px]">
      <div className="mb-2 font-semibold text-slate-200">
        {labelKey ? payload[0]?.payload?.[labelKey] : label}
      </div>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-5 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full" style={{ background: entry.color || entry.fill }} />
            {entry.name}
          </span>
          <span className="font-bold tab-number text-white">
            {formatValue ? formatValue(Number(entry.value)) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function PortfolioTimelineChart({
  data,
  formatValue,
  height = 300,
}: {
  data: { label: string; value: number; invested: number }[];
  formatValue: (v: number) => string;
  height?: number;
}) {
  return (
    <ChartFrame height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="pyValGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#EDB04A" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#EDB04A" stopOpacity={0.01} />
          </linearGradient>
          <linearGradient id="pyInvGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.22} />
            <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatValue(v)}
          width={68}
        />
        <Tooltip content={<GlassTooltip formatValue={formatValue} />} cursor={{ stroke: "rgba(237,176,74,0.4)", strokeDasharray: "4 4" }} />
        <Area
          type="monotone"
          dataKey="value"
          name="Portfolio Value"
          stroke="#EDB04A"
          strokeWidth={2.8}
          fill="url(#pyValGrad)"
          activeDot={{ r: 5, fill: "#EDB04A", stroke: "#0B1224", strokeWidth: 2 }}
        />
        <Area
          type="monotone"
          dataKey="invested"
          name="Capital Invested"
          stroke="#38BDF8"
          strokeWidth={1.8}
          strokeDasharray="5 4"
          fill="url(#pyInvGrad)"
        />
      </AreaChart>
    </ChartFrame>
  );
}

export function RentalIncomeChart({
  data,
  projected,
  formatValue,
  height = 280,
}: {
  data: { label: string; shortLabel: string; income: number }[];
  projected?: number;
  formatValue: (v: number) => string;
  height?: number;
}) {
  return (
    <ChartFrame height={height}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="pyBarGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F7D58A" />
            <stop offset="100%" stopColor="#D48A25" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
        <XAxis dataKey="shortLabel" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatValue(v)}
          width={62}
        />
        <Tooltip content={<GlassTooltip formatValue={formatValue} labelKey="label" />} cursor={{ fill: "rgba(237,176,74,0.07)" }} />
        {projected !== undefined && projected > 0 && (
          <ReferenceLine
            y={projected}
            stroke="#34D399"
            strokeDasharray="4 4"
            label={{ value: "Target run-rate", position: "insideTopRight", fill: "#34d399", fontSize: 10 }}
          />
        )}
        <Bar dataKey="income" name="Rental Income" fill="url(#pyBarGold)" radius={[6, 6, 2, 2]} maxBarSize={38} />
      </BarChart>
    </ChartFrame>
  );
}

export function AllocationDonut({
  data,
  centerLabel,
  centerValue,
  height = 260,
}: {
  data: { name: string; value: number; fill: string }[];
  centerLabel?: string;
  centerValue?: string;
  height?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div className="relative w-full" style={{ height }}>
      <ChartFrame height={height}>
        <PieChart>
          <Pie
            data={data.length ? data : [{ name: "Unallocated", value: 1, fill: "#334155" }]}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius="62%"
            outerRadius="88%"
            paddingAngle={3}
            stroke="none"
          >
            {(data.length ? data : [{ fill: "#334155" }]).map((entry, idx) => (
              <Cell key={idx} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip
            content={
              <GlassTooltip
                formatValue={(v) => `${((v / total) * 100).toFixed(1)}%`}
              />
            }
          />
        </PieChart>
      </ChartFrame>
      {centerValue && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="font-display text-lg font-extrabold tab-number text-foreground">{centerValue}</div>
          <div className="text-[11px] text-muted-foreground">{centerLabel || "Allocation"}</div>
        </div>
      )}
    </div>
  );
}

export function YieldComparisonBar({
  data,
  height = 300,
}: {
  data: { name: string; yield: number; appreciation: number }[];
  height?: number;
}) {
  return (
    <ChartFrame height={height}>
      <BarChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={48} />
        <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} unit="%" />
        <Tooltip
          content={<GlassTooltip formatValue={(v) => `${v.toFixed(2)}%`} />}
          cursor={{ fill: "rgba(237,176,74,0.07)" }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        <Bar dataKey="yield" name="Net Rental Yield" fill="#EDB04A" radius={[6, 6, 0, 0]} maxBarSize={28} />
        <Bar dataKey="appreciation" name="Proj. Appreciation" fill="#38BDF8" radius={[6, 6, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ChartFrame>
  );
}
