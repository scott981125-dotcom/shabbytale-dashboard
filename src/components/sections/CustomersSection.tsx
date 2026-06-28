"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Order } from "@/types/data";
import {
  getCustomerKpis,
  getMonthlyCustomerBreakdown,
  getPurchaseFrequencyDistribution,
} from "@/lib/analytics";
import { asNumber, formatMonthLabel, formatPercent } from "@/lib/format";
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

const FREQUENCY_COLORS = ["#ff385c", "#22c55e", "#f59e0b", "#552bff"];

interface CustomersSectionProps {
  orders: Order[];
}

export function CustomersSection({ orders }: CustomersSectionProps) {
  const kpis = getCustomerKpis(orders);
  const monthlyBreakdown = getMonthlyCustomerBreakdown(orders).map((m) => ({
    ...m,
    monthLabel: formatMonthLabel(m.month),
  }));
  const frequency = getPurchaseFrequencyDistribution(orders);
  const frequencyTotal = frequency.reduce((sum, f) => sum + f.buyerCount, 0);
  const frequencyWithShare = frequency.map((f) => ({
    ...f,
    share: frequencyTotal > 0 ? (f.buyerCount / frequencyTotal) * 100 : 0,
  }));

  const peopleFormatter = (entry: { value?: number | string }) =>
    `${asNumber(entry.value).toLocaleString()}명`;

  return (
    <section id="customers" className="flex flex-col gap-5 pt-2 pb-10 scroll-mt-[calc(var(--header-height)+24px)]">
      <h2 className="text-lg font-semibold">재구매·고객 현황</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="전체 고유 구매자 수" value={`${kpis.uniqueBuyers.toLocaleString()}명`} />
        <KpiCard label="재구매 고객 수" value={`${kpis.repeatBuyers.toLocaleString()}명`} />
        <KpiCard label="재구매율" value={formatPercent(kpis.repeatRate)} />
      </div>

      <Card>
        <h3 className="text-sm font-medium text-muted mb-4">월별 신규 vs 재구매 고객</h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={monthlyBreakdown} margin={CHART_MARGIN}>
            <CartesianGrid {...chartGridProps} vertical={false} />
            <XAxis dataKey="monthLabel" tick={chartAxisTick} axisLine={{ stroke: AXIS_LINE_COLOR }} tickLine={false} />
            <YAxis tick={chartAxisTick} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: TOOLTIP_CURSOR_FILL }}
              content={<ChartTooltip valueFormatter={peopleFormatter} />}
            />
            <Legend wrapperStyle={LEGEND_STYLE} />
            <Bar dataKey="newCustomers" name="신규" stackId="a" fill="#ff385c" />
            <Bar dataKey="repeatCustomers" name="재구매" stackId="a" fill="#22c55e" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <h3 className="text-sm font-medium text-muted mb-4">구매 빈도 분포</h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <PieChart>
            <Pie
              data={frequencyWithShare}
              dataKey="buyerCount"
              nameKey="label"
              innerRadius={80}
              outerRadius={130}
              paddingAngle={2}
            >
              {frequencyWithShare.map((_, i) => (
                <Cell key={i} fill={FREQUENCY_COLORS[i % FREQUENCY_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              content={
                <ChartTooltip
                  valueFormatter={(entry) => {
                    const share = asNumber(
                      (entry.payload as { share?: number } | undefined)?.share
                    );
                    return `${peopleFormatter(entry)} (${share.toFixed(1)}%)`;
                  }}
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5 mt-2">
          {frequencyWithShare.map((f, i) => (
            <div key={f.label} className="flex items-center gap-1.5 text-xs text-muted min-w-0">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: FREQUENCY_COLORS[i % FREQUENCY_COLORS.length] }}
              />
              <span className="truncate">
                {f.label} · {f.buyerCount.toLocaleString()}명 ({f.share.toFixed(1)}%)
              </span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
