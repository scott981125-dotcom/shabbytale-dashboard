"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Order, Settlement, UnitPrice } from "@/types/data";
import { getMonthlySettlements, getSalesKpis } from "@/lib/analytics";
import { asNumber, formatMonthLabel, formatPercent, formatWon } from "@/lib/format";
import {
  AXIS_LINE_COLOR,
  CHART_HEIGHT,
  CHART_MARGIN,
  LEGEND_STYLE,
  TOOLTIP_CURSOR_FILL,
  chartAxisTick,
  chartGridProps,
} from "@/lib/chartTheme";
import { Card } from "@/components/ui/Card";
import { KpiCard } from "@/components/ui/KpiCard";
import { ChartTooltip } from "@/components/charts/ChartTooltip";

interface SalesSectionProps {
  settlements: Settlement[];
  orders: Order[];
  unitPrices: UnitPrice[];
}

const ACCENT = "#ff385c";

export function SalesSection({ settlements, orders, unitPrices }: SalesSectionProps) {
  const monthly = getMonthlySettlements(settlements, orders, unitPrices);
  const kpis = getSalesKpis(settlements, orders, unitPrices);

  const chartData = monthly.map((m) => ({
    ...m,
    monthLabel: formatMonthLabel(m.month),
  }));

  return (
    <section id="sales" className="flex flex-col gap-5 pt-2 scroll-mt-[calc(var(--header-height)+24px)]">
      <h2 className="text-lg font-semibold">매출·정산 현황</h2>

      <p className="text-xs text-muted -mt-3">
        {kpis.latestMonth
          ? `${kpis.latestMonth} 정산 기준 (정산이 격월로 들어와 최신 정산월을 표시합니다)`
          : "정산 데이터가 없습니다"}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label={`${kpis.latestMonth ?? "최근"} 판매금액`}
          value={formatWon(kpis.monthSales)}
          delta={kpis.salesDelta}
          deltaFormatter={formatWon}
          deltaLabel="전 정산월 대비"
        />
        <KpiCard
          label={`${kpis.latestMonth ?? "최근"} 정산금액`}
          value={formatWon(kpis.monthSettlement)}
          delta={kpis.settlementDelta}
          deltaFormatter={formatWon}
          deltaLabel="전 정산월 대비"
        />
        <KpiCard
          label={`${kpis.latestMonth ?? "최근"} 수취율`}
          value={formatPercent(kpis.monthReceiptRate)}
          delta={kpis.receiptRateDelta}
          deltaLabel="전 정산월 대비"
        />
        <KpiCard
          label={`${kpis.latestMonth ?? "최근"} 순이익`}
          value={formatWon(kpis.monthNetProfit)}
          delta={kpis.netProfitDelta}
          deltaFormatter={formatWon}
          deltaLabel="전 정산월 대비"
          extra={
            kpis.unmatchedOrderCount > 0 ? (
              <span className="text-xs text-muted">
                단가표 미매칭 {kpis.unmatchedOrderCount}건 제외
              </span>
            ) : undefined
          }
        />
        <KpiCard
          label={`${kpis.latestMonth ?? "최근"} 순이익률`}
          value={formatPercent(kpis.monthNetProfitRate)}
          delta={kpis.netProfitRateDelta}
          deltaLabel="전 정산월 대비"
        />
        <KpiCard label="누적 정산금액" value={formatWon(kpis.cumulativeSettlement)} />
      </div>

      <Card>
        <h3 className="text-sm font-medium text-muted mb-4">월별 판매금액 vs 정산금액</h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={chartData} margin={CHART_MARGIN}>
            <CartesianGrid {...chartGridProps} vertical={false} />
            <XAxis dataKey="monthLabel" tick={chartAxisTick} axisLine={{ stroke: AXIS_LINE_COLOR }} tickLine={false} />
            <YAxis
              tick={chartAxisTick}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 10000).toLocaleString()}만`}
            />
            <Tooltip
              cursor={{ fill: TOOLTIP_CURSOR_FILL }}
              content={
                <ChartTooltip
                  valueFormatter={(entry) =>
                    entry.name === "수취율"
                      ? formatPercent(asNumber(entry.value))
                      : formatWon(asNumber(entry.value))
                  }
                />
              }
            />
            <Legend wrapperStyle={LEGEND_STYLE} />
            <Bar dataKey="salesAmount" name="판매금액" fill={ACCENT}>
              <LabelList
                dataKey="receiptRate"
                position="top"
                formatter={(v: unknown) => formatPercent(asNumber(v))}
                style={{ fontSize: 11, fill: "var(--foreground)" }}
              />
            </Bar>
            <Bar dataKey="settlementAmount" name="정산금액" fill="#22c55e" />
            <Bar dataKey="netProfit" name="순이익" fill="#f97316" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <h3 className="text-sm font-medium text-muted mb-4">
          월별 판매금액 구성 (정산 / 수수료 / 쿠폰)
        </h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={chartData} margin={CHART_MARGIN}>
            <CartesianGrid {...chartGridProps} vertical={false} />
            <XAxis dataKey="monthLabel" tick={chartAxisTick} axisLine={{ stroke: AXIS_LINE_COLOR }} tickLine={false} />
            <YAxis
              tick={chartAxisTick}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 10000).toLocaleString()}만`}
            />
            <Tooltip
              cursor={{ fill: TOOLTIP_CURSOR_FILL }}
              content={
                <ChartTooltip
                  valueFormatter={(entry) => {
                    const v = asNumber(entry.value);
                    const total = asNumber(
                      (entry.payload as { salesAmount?: number } | undefined)?.salesAmount
                    );
                    const ratio = total > 0 ? (v / total) * 100 : 0;
                    return `${formatWon(v)} (${ratio.toFixed(1)}%)`;
                  }}
                />
              }
            />
            <Legend wrapperStyle={LEGEND_STYLE} />
            <Bar dataKey="settlementAmount" name="정산금액" stackId="a" fill={ACCENT} />
            <Bar dataKey="feeTotal" name="수수료 합계" stackId="a" fill="#f59e0b" />
            <Bar dataKey="couponShareAmount" name="쿠폰 분담액" stackId="a" fill="#22c55e" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </section>
  );
}
