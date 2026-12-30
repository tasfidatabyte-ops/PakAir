import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "../../lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

export interface CityBarDatum {
  city: string;
  value: number | null;
}

interface CityBarChartProps {
  title: string;
  description?: string;
  caption?: string;
  data: CityBarDatum[];
  unit: string;
  metricLabel: string;
  barColorVar?: "--chart-1" | "--chart-2";
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number | null; payload: CityBarDatum }>;
  unit: string;
  metricLabel: string;
}

function BarTooltip({ active, payload, unit, metricLabel }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs shadow-md">
      <p className="font-heading font-semibold text-[var(--foreground)]">
        {item.city}
      </p>
      <p className="mt-0.5 tabular-nums text-[var(--muted-foreground)]">
        {metricLabel}:{" "}
        <span className="font-semibold text-[var(--foreground)]">
          {formatNumber(item.value)}
        </span>
        {item.value !== null && unit ? ` ${unit}` : ""}
      </p>
    </div>
  );
}

export function CityBarChart({
  title,
  description,
  caption,
  data,
  unit,
  metricLabel,
  barColorVar = "--chart-1",
}: CityBarChartProps) {
  const hasAnyValue = data.some(
    (d) => d.value !== null && Number.isFinite(d.value)
  );

  const summaryText = hasAnyValue
    ? `${title}: ${data
        .map((d) => `${d.city} ${formatNumber(d.value)}${d.value !== null && unit ? ` ${unit}` : ""}`)
        .join(", ")}.`
    : `${title}: no numeric values available.`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <p className="sr-only">{summaryText}</p>
        {!hasAnyValue ? (
          <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-sm text-[var(--muted-foreground)]">
            No values available to chart.
          </div>
        ) : (
          <div className="h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 12, right: 16, left: 6, bottom: 8 }}
                barCategoryGap="28%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--chart-grid)"
                />
                <XAxis
                  dataKey="city"
                  tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--chart-grid)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  label={
                    unit
                      ? {
                          value: unit,
                          angle: -90,
                          position: "insideLeft",
                          offset: 6,
                          style: {
                            fill: "var(--chart-axis)",
                            fontSize: 11,
                            textAnchor: "middle",
                          },
                        }
                      : undefined
                  }
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-subtle)", opacity: 0.7 }}
                  content={
                    <BarTooltip unit={unit} metricLabel={metricLabel} />
                  }
                />
                <Bar
                  dataKey="value"
                  name={metricLabel}
                  fill={`var(${barColorVar})`}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={68}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {caption && (
          <p className="mt-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
            {caption}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
