import { Card } from "./Card";

interface KpiCardProps {
  label: string;
  value: string;
  delta?: number;
  deltaFormatter?: (absDelta: number) => string;
  deltaLabel?: string;
  extra?: React.ReactNode;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaFormatter = (absDelta) => `${absDelta.toFixed(1)}%p`,
  deltaLabel = "전월 대비",
  extra,
}: KpiCardProps) {
  const showDelta = typeof delta === "number" && !Number.isNaN(delta);
  const isUp = (delta ?? 0) >= 0;

  return (
    <Card className="flex flex-col gap-2 min-w-0">
      <span className="text-sm text-muted">{label}</span>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
        {showDelta && (
          <span
            className={`text-xs font-medium ${isUp ? "text-emerald-500" : "text-rose-500"}`}
          >
            {isUp ? "▲" : "▼"} {deltaFormatter(Math.abs(delta as number))} ({deltaLabel})
          </span>
        )}
      </div>
      {extra}
    </Card>
  );
}
