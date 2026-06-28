export function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatMonthLabel(month: string): string {
  const [, m] = month.split("-");
  return `${parseInt(m, 10)}월`;
}

export function asNumber(value: unknown): number {
  return typeof value === "number" ? value : Number(value) || 0;
}
