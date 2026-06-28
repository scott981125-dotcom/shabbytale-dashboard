import { Order, Settlement, UnitPrice } from "@/types/data";
import { buildUnitPriceMatcher, UnitPriceMatcher } from "@/lib/parse";

export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function currentMonthKey(): string {
  return monthKey(new Date());
}

// ---------- Section 1: Sales & Settlement ----------

export interface MonthlySettlementRow {
  month: string;
  salesAmount: number;
  settlementAmount: number;
  couponShareAmount: number;
  feeTotal: number;
  receiptRate: number;
  couponShareRate: number;
  feeRate: number;
  netProfit: number;
  unmatchedOrderCount: number;
}

function getProductionCostForOrders(
  orders: Order[],
  matcher: UnitPriceMatcher,
  month?: string
): { cost: number; unmatchedCount: number } {
  let cost = 0;
  let unmatchedCount = 0;

  for (const o of orders) {
    if (month) {
      if (!o.orderDate || monthKey(o.orderDate) !== month) continue;
    }
    const matched = matcher.find(o.productNameNormalized);
    if (!matched) {
      unmatchedCount += 1;
      continue;
    }
    cost += matched.finalProductionCost * (o.quantity || 1);
  }

  return { cost, unmatchedCount };
}

export function getMonthlySettlements(
  settlements: Settlement[],
  orders: Order[] = [],
  unitPrices: UnitPrice[] = []
): MonthlySettlementRow[] {
  const matcher = buildUnitPriceMatcher(unitPrices);

  return [...settlements]
    .sort((a, b) => a.settlementMonth.localeCompare(b.settlementMonth))
    .map((s) => {
      const { cost, unmatchedCount } = getProductionCostForOrders(
        orders,
        matcher,
        s.settlementMonth
      );
      return {
        month: s.settlementMonth,
        salesAmount: s.salesAmount,
        settlementAmount: s.settlementAmount,
        couponShareAmount: s.couponShareAmount,
        feeTotal: s.feeTotal,
        receiptRate: s.receiptRate,
        couponShareRate: s.couponShareRate,
        feeRate: s.feeRate,
        netProfit: s.settlementAmount - cost,
        unmatchedOrderCount: unmatchedCount,
      };
    });
}

export interface SalesKpis {
  latestMonth: string | null;
  monthSales: number;
  salesDelta: number;
  monthSettlement: number;
  settlementDelta: number;
  monthReceiptRate: number;
  receiptRateDelta: number;
  monthCouponShareRate: number;
  cumulativeSettlement: number;
  monthNetProfit: number;
  netProfitDelta: number;
  monthNetProfitRate: number;
  netProfitRateDelta: number;
  unmatchedOrderCount: number;
}

function getNetProfitForMonth(
  settlement: Settlement | undefined,
  orders: Order[],
  matcher: UnitPriceMatcher
): { netProfit: number; netProfitRate: number; unmatchedCount: number } {
  if (!settlement) return { netProfit: 0, netProfitRate: 0, unmatchedCount: 0 };
  const { cost, unmatchedCount } = getProductionCostForOrders(
    orders,
    matcher,
    settlement.settlementMonth
  );
  const netProfit = settlement.settlementAmount - cost;
  const netProfitRate =
    settlement.settlementAmount > 0 ? (netProfit / settlement.settlementAmount) * 100 : 0;
  return { netProfit, netProfitRate, unmatchedCount };
}

/**
 * 정산이 격월로 들어오는 구조라 "이번 달"은 거의 항상 비어 있다.
 * 대신 정산내역 시트에 실제로 들어온 가장 최근 월("최신 정산월")을 기준으로
 * KPI를 계산하고, 전월 대비도 그 직전 정산월과 비교한다.
 */
export function getSalesKpis(
  settlements: Settlement[],
  orders: Order[],
  unitPrices: UnitPrice[]
): SalesKpis {
  const sorted = [...settlements].sort((a, b) =>
    b.settlementMonth.localeCompare(a.settlementMonth)
  );
  const cur = sorted[0];
  const prev = sorted[1];
  const latestMonth = cur?.settlementMonth ?? null;

  const cumulativeSettlement = settlements.reduce((sum, s) => sum + s.settlementAmount, 0);
  const matcher = buildUnitPriceMatcher(unitPrices);

  const curNet = getNetProfitForMonth(cur, orders, matcher);
  const prevNet = getNetProfitForMonth(prev, orders, matcher);

  const monthSettlement = cur?.settlementAmount ?? 0;

  return {
    latestMonth,
    monthSales: cur?.salesAmount ?? 0,
    salesDelta: (cur?.salesAmount ?? 0) - (prev?.salesAmount ?? 0),
    monthSettlement,
    settlementDelta: monthSettlement - (prev?.settlementAmount ?? 0),
    monthReceiptRate: cur?.receiptRate ?? 0,
    receiptRateDelta: (cur?.receiptRate ?? 0) - (prev?.receiptRate ?? 0),
    monthCouponShareRate: cur?.couponShareRate ?? 0,
    cumulativeSettlement,
    monthNetProfit: curNet.netProfit,
    netProfitDelta: curNet.netProfit - prevNet.netProfit,
    monthNetProfitRate: curNet.netProfitRate,
    netProfitRateDelta: curNet.netProfitRate - prevNet.netProfitRate,
    unmatchedOrderCount: curNet.unmatchedCount,
  };
}

// ---------- Section 2: Goals ----------

export interface MonthlyGoal {
  salesGoal: number;
  settlementGoal: number;
}

export type GoalsMap = Record<string, MonthlyGoal>;

const GOALS_STORAGE_KEY = "shabbytail-goals";

export function loadGoals(): GoalsMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(GOALS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveGoals(goals: GoalsMap): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
}

// ---------- Section 3: Product Performance ----------

export interface ProductPerformance {
  productName: string;
  category: string;
  orderCount: number;
  totalAmount: number;
  avgPerOrder: number;
  finalProductionCost: number | null;
  consumerPrice: number | null;
  marginRate: number | null;
  perOrderNetProfit: number | null;
  salesShare: number;
  matched: boolean;
}

export function getProductPerformance(
  orders: Order[],
  unitPrices: UnitPrice[]
): ProductPerformance[] {
  const matcher = buildUnitPriceMatcher(unitPrices);

  const orderProductNames = Array.from(
    new Set(orders.map((o) => o.productNameNormalized).filter(Boolean))
  );
  const exactUnmatched = orderProductNames.filter((name) => !matcher.hasExactMatch(name));
  if (exactUnmatched.length > 0) {
    console.log("[상품명 매칭] 정확 일치 실패 목록:", exactUnmatched);
  }

  const grouped = new Map<
    string,
    { orderCount: number; totalAmount: number }
  >();

  for (const o of orders) {
    const key = o.productNameNormalized;
    const existing = grouped.get(key) ?? { orderCount: 0, totalAmount: 0 };
    existing.orderCount += 1;
    existing.totalAmount += o.totalOrderAmount;
    grouped.set(key, existing);
  }

  const totalRevenue = Array.from(grouped.values()).reduce(
    (sum, g) => sum + g.totalAmount,
    0
  );

  const result: ProductPerformance[] = Array.from(grouped.entries()).map(
    ([productName, g]) => {
      const matchedPrice = matcher.find(productName);
      if (!matchedPrice) {
        console.log(`매칭 실패: ${productName}`);
      }

      const avgPerOrder = g.orderCount > 0 ? g.totalAmount / g.orderCount : 0;
      const finalProductionCost = matchedPrice ? matchedPrice.finalProductionCost : null;
      const perOrderNetProfit =
        matchedPrice && finalProductionCost !== null
          ? avgPerOrder - finalProductionCost
          : null;

      return {
        productName,
        category: matchedPrice?.category ?? "-",
        orderCount: g.orderCount,
        totalAmount: g.totalAmount,
        avgPerOrder,
        finalProductionCost,
        consumerPrice: matchedPrice ? matchedPrice.consumerPrice : null,
        marginRate: matchedPrice ? matchedPrice.marginRate : null,
        perOrderNetProfit,
        salesShare: totalRevenue > 0 ? (g.totalAmount / totalRevenue) * 100 : 0,
        matched: Boolean(matchedPrice),
      };
    }
  );

  return result.sort((a, b) => b.totalAmount - a.totalAmount);
}

export interface ProductKpis {
  productCount: number;
  topProductName: string;
  avgMarginRate: number;
}

export function getProductKpis(performance: ProductPerformance[]): ProductKpis {
  const matched = performance.filter((p) => p.matched && p.marginRate !== null);
  const weightedRevenue = matched.reduce((sum, p) => sum + p.totalAmount, 0);
  const avgMarginRate =
    weightedRevenue > 0
      ? matched.reduce((sum, p) => sum + (p.marginRate ?? 0) * p.totalAmount, 0) /
        weightedRevenue
      : 0;

  return {
    productCount: performance.length,
    topProductName: performance[0]?.productName ?? "-",
    avgMarginRate,
  };
}

export interface DonutSlice {
  name: string;
  value: number;
  share: number;
}

export function getProductDonutData(performance: ProductPerformance[]): DonutSlice[] {
  const total = performance.reduce((sum, p) => sum + p.totalAmount, 0);
  const top6 = performance.slice(0, 6);
  const rest = performance.slice(6);
  const restTotal = rest.reduce((sum, p) => sum + p.totalAmount, 0);

  const slices: DonutSlice[] = top6.map((p) => ({
    name: p.productName,
    value: p.totalAmount,
    share: total > 0 ? (p.totalAmount / total) * 100 : 0,
  }));

  if (restTotal > 0) {
    slices.push({
      name: "기타",
      value: restTotal,
      share: total > 0 ? (restTotal / total) * 100 : 0,
    });
  }

  return slices;
}

// ---------- Section 4: Customers ----------

export interface CustomerKpis {
  uniqueBuyers: number;
  repeatBuyers: number;
  repeatRate: number;
}

function buildBuyerOrderMap(orders: Order[]): Map<string, Order[]> {
  const map = new Map<string, Order[]>();
  for (const o of orders) {
    if (!o.buyerPhone) continue;
    const list = map.get(o.buyerPhone) ?? [];
    list.push(o);
    map.set(o.buyerPhone, list);
  }
  return map;
}

export function getCustomerKpis(orders: Order[]): CustomerKpis {
  const buyerMap = buildBuyerOrderMap(orders);
  const uniqueBuyers = buyerMap.size;
  let repeatBuyers = 0;
  for (const list of buyerMap.values()) {
    if (list.length >= 2) repeatBuyers += 1;
  }
  return {
    uniqueBuyers,
    repeatBuyers,
    repeatRate: uniqueBuyers > 0 ? (repeatBuyers / uniqueBuyers) * 100 : 0,
  };
}

export interface MonthlyCustomerRow {
  month: string;
  newCustomers: number;
  repeatCustomers: number;
}

export function getMonthlyCustomerBreakdown(orders: Order[]): MonthlyCustomerRow[] {
  const buyerMap = buildBuyerOrderMap(orders);

  // first order month per buyer
  const firstMonth = new Map<string, string>();
  for (const [phone, list] of buyerMap.entries()) {
    const dates = list
      .map((o) => o.orderDate)
      .filter((d): d is Date => d !== null)
      .sort((a, b) => a.getTime() - b.getTime());
    if (dates.length > 0) {
      firstMonth.set(phone, monthKey(dates[0]));
    }
  }

  const monthly = new Map<string, { newSet: Set<string>; repeatSet: Set<string> }>();

  for (const o of orders) {
    if (!o.orderDate || !o.buyerPhone) continue;
    const m = monthKey(o.orderDate);
    const entry = monthly.get(m) ?? { newSet: new Set(), repeatSet: new Set() };
    const isNewMonth = firstMonth.get(o.buyerPhone) === m;
    if (isNewMonth) {
      entry.newSet.add(o.buyerPhone);
    } else {
      entry.repeatSet.add(o.buyerPhone);
    }
    monthly.set(m, entry);
  }

  return Array.from(monthly.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, v]) => ({
      month,
      newCustomers: v.newSet.size,
      repeatCustomers: v.repeatSet.size,
    }));
}

export interface PurchaseFrequencyRow {
  label: string;
  buyerCount: number;
}

export function getPurchaseFrequencyDistribution(orders: Order[]): PurchaseFrequencyRow[] {
  const buyerMap = buildBuyerOrderMap(orders);
  let one = 0;
  let two = 0;
  let three = 0;
  let fourPlus = 0;

  for (const list of buyerMap.values()) {
    const count = list.length;
    if (count === 1) one += 1;
    else if (count === 2) two += 1;
    else if (count === 3) three += 1;
    else fourPlus += 1;
  }

  return [
    { label: "1회", buyerCount: one },
    { label: "2회", buyerCount: two },
    { label: "3회", buyerCount: three },
    { label: "4회+", buyerCount: fourPlus },
  ];
}
