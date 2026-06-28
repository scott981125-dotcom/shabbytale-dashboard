"use client";

import { useCallback, useEffect, useState } from "react";
import { Order, SheetsResponse } from "@/types/data";

interface UseSheetsDataResult {
  data: SheetsResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const ORDER_DATE_FIELDS: (keyof Order)[] = [
  "orderDate",
  "paymentDate",
  "preparedDate",
  "shippedDate",
  "deliveredDate",
  "confirmedDate",
];

// JSON has no Date type, so dates arrive as ISO strings (or null) and must be revived.
function reviveOrderDates(orders: Order[]): Order[] {
  return orders.map((order) => {
    const revived = { ...order };
    for (const field of ORDER_DATE_FIELDS) {
      const value = order[field] as unknown;
      (revived as unknown as Record<string, Date | null>)[field] = value
        ? new Date(value as string)
        : null;
    }
    return revived;
  });
}

export function useSheetsData(): UseSheetsDataResult {
  const [data, setData] = useState<SheetsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sheets", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error ?? "데이터를 불러오지 못했습니다.");
      }
      const parsed = json as SheetsResponse;
      setData({ ...parsed, orders: reviveOrderDates(parsed.orders) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial + refresh-triggered fetch; setState calls happen inside the
    // async fetchData body, not synchronously in the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refresh: fetchData };
}
