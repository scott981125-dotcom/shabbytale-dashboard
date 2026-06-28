"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Settlement } from "@/types/data";
import {
  GoalsMap,
  currentMonthKey,
  getMonthlySettlements,
  loadGoals,
  saveGoals,
} from "@/lib/analytics";
import { asNumber, formatMonthLabel, formatWon } from "@/lib/format";
import {
  AXIS_LINE_COLOR,
  CHART_HEIGHT,
  CHART_MARGIN,
  LEGEND_STYLE,
  chartAxisTick,
  chartGridProps,
} from "@/lib/chartTheme";
import { Card } from "@/components/ui/Card";
import { KpiCard } from "@/components/ui/KpiCard";
import { ChartTooltip } from "@/components/charts/ChartTooltip";

const ACCENT = "#ff385c";

interface GoalsSectionProps {
  settlements: Settlement[];
}

function ProgressBar({ ratio }: { ratio: number }) {
  const clamped = Math.min(Math.max(ratio, 0), 100);
  return (
    <div className="w-full h-2 rounded-full bg-card-border overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{ width: `${clamped}%`, backgroundColor: ACCENT }}
      />
    </div>
  );
}

export function GoalsSection({ settlements }: GoalsSectionProps) {
  const monthly = getMonthlySettlements(settlements);
  const months = useMemo(() => monthly.map((m) => m.month), [monthly]);

  const [goals, setGoals] = useState<GoalsMap>(loadGoals);
  const [selectedMonth, setSelectedMonth] = useState(
    () => months[months.length - 1] ?? currentMonthKey()
  );

  const currentGoal = goals[selectedMonth] ?? { salesGoal: 0, settlementGoal: 0 };
  const currentActual = monthly.find((m) => m.month === selectedMonth);

  const salesAchievement =
    currentGoal.salesGoal > 0
      ? ((currentActual?.salesAmount ?? 0) / currentGoal.salesGoal) * 100
      : 0;
  const remainingToGoal = Math.max(
    currentGoal.salesGoal - (currentActual?.salesAmount ?? 0),
    0
  );

  const updateGoal = (field: "salesGoal" | "settlementGoal", value: number) => {
    const next: GoalsMap = {
      ...goals,
      [selectedMonth]: { ...currentGoal, [field]: value },
    };
    setGoals(next);
    saveGoals(next);
  };

  const chartData = monthly.map((m) => ({
    monthLabel: formatMonthLabel(m.month),
    actual: m.salesAmount,
    goal: goals[m.month]?.salesGoal ?? null,
  }));

  return (
    <section id="goals" className="flex flex-col gap-5 pt-2 scroll-mt-[calc(var(--header-height)+24px)]">
      <h2 className="text-lg font-semibold">목표 대비 달성률</h2>

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">월 선택</label>
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="appearance-none rounded-sm border border-card-border bg-transparent pl-3 pr-9 py-2 text-sm"
            >
              {(months.includes(selectedMonth) ? months : [...months, selectedMonth]).map(
                (m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                )
              )}
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">판매금액 목표</label>
          <input
            type="text"
            inputMode="numeric"
            value={currentGoal.salesGoal ? currentGoal.salesGoal.toLocaleString("ko-KR") : ""}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
              updateGoal("salesGoal", Number(digitsOnly) || 0);
            }}
            placeholder="0"
            className="rounded-sm border border-card-border bg-transparent px-3 py-2 text-sm w-44"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <KpiCard
          label={`${selectedMonth} 판매 달성률`}
          value={`${salesAchievement.toFixed(1)}%`}
          extra={<ProgressBar ratio={salesAchievement} />}
        />
        <KpiCard label="목표 달성까지 남은 금액" value={formatWon(remainingToGoal)} />
      </div>

      <Card>
        <h3 className="text-sm font-medium text-muted mb-4">월별 목표 vs 실적 (판매금액)</h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <LineChart data={chartData} margin={CHART_MARGIN}>
            <CartesianGrid {...chartGridProps} vertical={false} />
            <XAxis dataKey="monthLabel" tick={chartAxisTick} axisLine={{ stroke: AXIS_LINE_COLOR }} tickLine={false} />
            <YAxis
              tick={chartAxisTick}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 10000).toLocaleString()}만`}
            />
            <Tooltip
              content={<ChartTooltip valueFormatter={(entry) => formatWon(asNumber(entry.value))} />}
            />
            <Legend wrapperStyle={LEGEND_STYLE} />
            <Line dataKey="actual" name="실적" stroke={ACCENT} strokeWidth={2} dot={{ r: 3 }} />
            <Line
              dataKey="goal"
              name="목표"
              stroke="#929292"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={{ r: 3 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </section>
  );
}
