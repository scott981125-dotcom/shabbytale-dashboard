import { Order, Settlement, UnitPrice } from "@/types/data";

function toNumber(v: unknown): number {
  if (v === null || v === undefined) return 0;
  const s = String(v).trim().replace(/,/g, "");
  if (s === "" || s.toLowerCase() === "x") return 0;
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function toInt(v: unknown): number {
  return Math.trunc(toNumber(v));
}

function parseDate(v: unknown): Date | null {
  if (!v) return null;
  const s = String(v).trim();
  if (!s) return null;
  // expects "YYYY-MM-DD HH:mm" or similar; fall back to native Date parsing
  const normalized = s.replace(/\./g, "-").replace(/\s+/g, " ").trim();
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function normalizeProductName(name: string): string {
  return (name || "").replace(/\[.*?\]/g, "").trim();
}

/** 공백 제거 + 소문자 — 퍼지 매칭용 */
export function fuzzifyProductName(name: string): string {
  return normalizeProductName(name).replace(/\s+/g, "").toLowerCase();
}

export interface UnitPriceMatcher {
  find(productName: string): UnitPrice | null;
  hasExactMatch(productName: string): boolean;
}

export function buildUnitPriceMatcher(unitPrices: UnitPrice[]): UnitPriceMatcher {
  const exactMap = new Map<string, UnitPrice>();
  const fuzzyEntries: { fuzzy: string; unitPrice: UnitPrice }[] = [];

  for (const up of unitPrices) {
    exactMap.set(up.productName, up);
    fuzzyEntries.push({ fuzzy: fuzzifyProductName(up.productName), unitPrice: up });
  }

  const fuzzyMap = new Map<string, UnitPrice>();
  for (const entry of fuzzyEntries) {
    if (!fuzzyMap.has(entry.fuzzy)) {
      fuzzyMap.set(entry.fuzzy, entry.unitPrice);
    }
  }

  return {
    hasExactMatch(productName: string) {
      return exactMap.has(productName);
    },
    find(productName: string) {
      const exact = exactMap.get(productName);
      if (exact) return exact;

      const fuzzy = fuzzifyProductName(productName);
      if (!fuzzy) return null;

      const fuzzyExact = fuzzyMap.get(fuzzy);
      if (fuzzyExact) return fuzzyExact;

      const containmentMatches = fuzzyEntries.filter(
        (entry) => entry.fuzzy.includes(fuzzy) || fuzzy.includes(entry.fuzzy)
      );
      if (containmentMatches.length === 0) return null;

      containmentMatches.sort((a, b) => b.fuzzy.length - a.fuzzy.length);
      return containmentMatches[0].unitPrice;
    },
  };
}

export function parseOrders(rows: unknown[][]): Order[] {
  return rows
    .filter((row) => row && row.length > 0 && row[0])
    .map((row) => {
      const productName = String(row[19] ?? "");
      return {
        orderNo: String(row[0] ?? ""),
        productOrderNo: String(row[1] ?? ""),
        orderMessage: String(row[2] ?? ""),
        shippingMethod: String(row[3] ?? ""),
        courier: String(row[4] ?? ""),
        trackingNo: String(row[5] ?? ""),
        orderStatus: String(row[6] ?? ""),
        orderDate: parseDate(row[7]),
        paymentDate: parseDate(row[8]),
        preparedDate: parseDate(row[9]),
        shippedDate: parseDate(row[10]),
        deliveredDate: parseDate(row[11]),
        confirmedDate: parseDate(row[12]),
        purchaseCount: toInt(row[13]),
        buyerId: String(row[14] ?? ""),
        buyerName: String(row[15] ?? ""),
        receiverName: String(row[16] ?? ""),
        productNo: String(row[17] ?? ""),
        itemNo: String(row[18] ?? ""),
        productName,
        productNameNormalized: normalizeProductName(productName),
        optionInfo: String(row[20] ?? ""),
        optionItemNo: String(row[21] ?? ""),
        quantity: toInt(row[22]),
        productPrice: toNumber(row[23]),
        productDiscount: toNumber(row[24]),
        optionPrice: toNumber(row[25]),
        coupon: toNumber(row[26]),
        point: toNumber(row[27]),
        totalOrderAmount: toNumber(row[28]),
        extraShippingFee: toNumber(row[29]),
        buyerPhone: String(row[30] ?? ""),
        receiverPhone: String(row[31] ?? ""),
        address: String(row[32] ?? ""),
        zipCode: String(row[33] ?? ""),
        deliveryMessage: String(row[34] ?? ""),
        paymentMethod: String(row[35] ?? ""),
      };
    });
}

export function parseSettlements(rows: unknown[][]): Settlement[] {
  return rows
    .filter((row) => row && row.length > 0 && row[0])
    .map((row) => {
      const salesAmount = toNumber(row[2]);
      const settlementAmount = toNumber(row[1]);
      const couponShareAmount = toNumber(row[3]);
      const feeTotal = toNumber(row[4]);
      return {
        settlementMonth: String(row[0] ?? "").trim(),
        settlementAmount,
        salesAmount,
        couponShareAmount,
        feeTotal,
        receiptRate: salesAmount > 0 ? (settlementAmount / salesAmount) * 100 : 0,
        couponShareRate: salesAmount > 0 ? (couponShareAmount / salesAmount) * 100 : 0,
        feeRate: salesAmount > 0 ? (feeTotal / salesAmount) * 100 : 0,
      };
    });
}

function parseOutput(v: unknown): number {
  const s = String(v ?? "").trim();
  if (!s || s.toLowerCase() === "x") return 0;
  const direct = toNumber(s);
  if (!Number.isNaN(direct) && /^[\d,.\s]+$/.test(s)) return direct;
  // text like "팬던트: 6,069 참: 463" -> extract all numbers and sum
  const matches = s.match(/[\d,]+(\.\d+)?/g);
  if (!matches) return 0;
  return matches.reduce((sum, m) => sum + toNumber(m), 0);
}

function parseConsumerPrice(v: unknown): { value: number; raw: string } {
  const raw = String(v ?? "").trim();
  if (!raw) return { value: 0, raw };
  const matches = raw.match(/[\d,]+(\.\d+)?/g);
  if (!matches || matches.length === 0) return { value: toNumber(raw), raw };
  const nums = matches.map((m) => toNumber(m)).filter((n) => n > 0);
  if (nums.length === 0) return { value: 0, raw };
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
  return { value: avg, raw };
}

export function parseUnitPrices(rows: unknown[][]): UnitPrice[] {
  return rows
    .filter((row) => row && row.length > 0 && row[0])
    .map((row) => {
      const output = parseOutput(row[2]);
      const casting = toNumber(row[4]);
      const craft = toNumber(row[5]);
      const plating = toNumber(row[6]);
      const parts = toNumber(row[7]);
      const pkg = toNumber(row[8]);

      let productionCost = toNumber(row[9]);
      if (!row[9] || String(row[9]).trim() === "") {
        productionCost = casting + craft + plating + parts + pkg;
      }

      let finalProductionCost = toNumber(row[10]);
      if (!row[10] || String(row[10]).trim() === "") {
        finalProductionCost = productionCost + output;
      }

      const recommendedPrice = toNumber(row[11]);
      const { value: consumerPrice, raw: priceRaw } = parseConsumerPrice(row[12]);

      const marginRate =
        consumerPrice > 0
          ? ((consumerPrice - finalProductionCost) / consumerPrice) * 100
          : 0;

      return {
        productName: normalizeProductName(String(row[0] ?? "")),
        category: String(row[1] ?? ""),
        output,
        material: String(row[3] ?? ""),
        casting,
        craft,
        plating,
        parts,
        package: pkg,
        productionCost,
        finalProductionCost,
        recommendedPrice,
        consumerPrice,
        priceRaw,
        marginRate,
      };
    });
}
