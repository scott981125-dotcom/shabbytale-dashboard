"use client";

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
  dataKey?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: TooltipEntry[];
  valueFormatter?: (entry: TooltipEntry) => string;
}

export function ChartTooltip({ active, label, payload, valueFormatter }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="card-hover-shadow min-w-[150px] rounded-sm bg-white px-3 py-2">
      {label !== undefined && (
        <div className="mb-1 text-xs font-semibold text-muted">{label}</div>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, i) => (
          <div key={`${entry.dataKey ?? entry.name ?? i}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-xs text-foreground">
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="text-xs font-medium text-foreground">
              {valueFormatter ? valueFormatter(entry) : String(entry.value ?? "")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
