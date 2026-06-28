"use client";

import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Order, UnitPrice } from "@/types/data";
import {
  ProductPerformance,
  getProductDonutData,
  getProductKpis,
  getProductPerformance,
} from "@/lib/analytics";
import { asNumber, formatPercent, formatWon } from "@/lib/format";
import { CHART_HEIGHT } from "@/lib/chartTheme";
import { Card } from "@/components/ui/Card";
import { KpiCard } from "@/components/ui/KpiCard";
import { FilterPill } from "@/components/ui/FilterPill";
import { Table, Th, Td, Tr } from "@/components/ui/Table";
import { ChartTooltip } from "@/components/charts/ChartTooltip";

interface ProductsSectionProps {
  orders: Order[];
  unitPrices: UnitPrice[];
}

const DONUT_COLORS = [
  "#ff385c",
  "#22c55e",
  "#f59e0b",
  "#552bff",
  "#0ea5e9",
  "#a855f7",
  "#94a3b8",
];

type SortKey = keyof ProductPerformance;

const COLUMNS: { key: SortKey; label: string; align: "left" | "right" }[] = [
  { key: "productName", label: "상품명", align: "left" },
  { key: "category", label: "분류", align: "left" },
  { key: "orderCount", label: "주문건수", align: "right" },
  { key: "totalAmount", label: "총 결제금액", align: "right" },
  { key: "avgPerOrder", label: "건당 평균", align: "right" },
  { key: "finalProductionCost", label: "최종 생산가", align: "right" },
  { key: "consumerPrice", label: "소비자판매가", align: "right" },
  { key: "marginRate", label: "마진율(%)", align: "right" },
  { key: "perOrderNetProfit", label: "건당 순이익", align: "right" },
  { key: "salesShare", label: "매출 비중(%)", align: "right" },
];

export function ProductsSection({ orders, unitPrices }: ProductsSectionProps) {
  const performance = useMemo(
    () => getProductPerformance(orders, unitPrices),
    [orders, unitPrices]
  );
  const kpis = getProductKpis(performance);
  const donutData = getProductDonutData(performance);

  const categories = useMemo(
    () => Array.from(new Set(performance.map((p) => p.category).filter((c) => c !== "-"))),
    [performance]
  );

  const [categoryFilter, setCategoryFilter] = useState<string>("전체");
  const [sortKey, setSortKey] = useState<SortKey>("totalAmount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    const base =
      categoryFilter === "전체" ? performance : performance.filter((p) => p.category === categoryFilter);
    const sorted = [...base].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const an = typeof av === "number" ? av : 0;
      const bn = typeof bv === "number" ? bv : 0;
      return sortDir === "desc" ? bn - an : an - bn;
    });
    return sorted;
  }, [performance, categoryFilter, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  return (
    <section id="products" className="flex flex-col gap-5 pt-2 scroll-mt-[calc(var(--header-height)+24px)]">
      <h2 className="text-lg font-semibold">상품별 성과</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="판매 상품 종류 수" value={`${kpis.productCount}개`} />
        <KpiCard label="최고 매출 상품명" value={kpis.topProductName} />
        <KpiCard label="평균 마진율" value={formatPercent(kpis.avgMarginRate)} />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-sm font-medium text-muted">상품별 성과</h3>
          <div className="flex gap-2 flex-wrap">
            {["전체", ...categories].map((c) => (
              <FilterPill
                key={c}
                label={c}
                active={categoryFilter === c}
                onClick={() => setCategoryFilter(c)}
              />
            ))}
          </div>
        </div>
        <Table>
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <Th key={col.key} align={col.align} onClick={() => toggleSort(col.key)}>
                  {col.label}
                  {sortKey === col.key && (sortDir === "desc" ? " ▼" : " ▲")}
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <Tr key={p.productName}>
                <Td>{p.productName}</Td>
                <Td>{p.category}</Td>
                <Td align="right">{p.orderCount}</Td>
                <Td align="right">{formatWon(p.totalAmount)}</Td>
                <Td align="right">{formatWon(p.avgPerOrder)}</Td>
                <Td align="right">
                  {p.finalProductionCost !== null ? formatWon(p.finalProductionCost) : "-"}
                </Td>
                <Td align="right">
                  {p.consumerPrice !== null ? formatWon(p.consumerPrice) : "-"}
                </Td>
                <Td align="right">
                  {p.marginRate !== null ? formatPercent(p.marginRate) : "-"}
                </Td>
                <Td align="right">
                  {p.perOrderNetProfit !== null ? formatWon(p.perOrderNetProfit) : "-"}
                </Td>
                <Td align="right">{formatPercent(p.salesShare)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Card>
        <h3 className="text-sm font-medium text-muted mb-4">상품별 매출 비중</h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <PieChart>
            <Pie
              data={donutData}
              dataKey="value"
              nameKey="name"
              innerRadius={80}
              outerRadius={130}
              paddingAngle={2}
            >
              {donutData.map((_, i) => (
                <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              content={
                <ChartTooltip
                  valueFormatter={(entry) => {
                    const v = asNumber(entry.value);
                    const share = asNumber(
                      (entry.payload as { share?: number } | undefined)?.share
                    );
                    return `${formatWon(v)} (${share.toFixed(1)}%)`;
                  }}
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 mt-2">
          {donutData.map((d, i) => (
            <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted min-w-0">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
              />
              <span className="truncate">
                {d.name} · {formatWon(d.value)} ({d.share.toFixed(1)}%)
              </span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
