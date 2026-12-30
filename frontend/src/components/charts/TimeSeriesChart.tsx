import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyRecord, ISODate, PollutantField } from "../../types/api";
import {
  addDaysUTC,
  daysBetweenUTC,
  EMPTY_VALUE,
  formatDate,
  formatNumber,
  formatShortDate,
  getPollutantMeta,
} from "../../lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

interface ChartPoint {
  date: ISODate;
  value: number | null;
}

interface TimeSeriesChartProps {
  city: string;
  records: DailyRecord[];
  field: PollutantField;
}

const MAX_GAP_FILL_DAYS = 10_000;

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  label: string;
  unit: string | null;
}

function SeriesTooltip({ active, payload, label, unit }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs shadow-md">
      <p className="font-heading font-semibold text-[var(--foreground)]">
        {formatDate(point.date)}
      </p>
      <p className="mt-0.5 tabular-nums text-[var(--muted-foreground)]">
        {label}:{" "}
        <span className="font-semibold text-[var(--foreground)]">
          {point.value === null ? EMPTY_VALUE : formatNumber(point.value)}
        </span>
        {point.value !== null && unit ? ` ${unit}` : ""}
      </p>
    </div>
  );
}

/**
 * Sorts records oldest-first and inserts null entries for missing calendar days
 * so Recharts breaks the line across both null measurements and missing dates.
 */
function buildSeries(records: DailyRecord[], field: PollutantField): ChartPoint[] {
  if (records.length === 0) return [];

  const byDate = new Map<ISODate, number | null>();
  for (const record of records) {
    const raw = record[field];
    const value =
      typeof raw === "number" && Number.isFinite(raw) ? raw : null;
    byDate.set(record.date, value);
  }

  const sortedDates = Array.from(byDate.keys()).sort();
  const first = sortedDates[0];
  const last = sortedDates[sortedDates.length - 1];
  const span = daysBetweenUTC(first, last);

  if (span === null || span <= 0 || span > MAX_GAP_FILL_DAYS) {
    return sortedDates.map((date) => ({
      date,
      value: byDate.get(date) ?? null,
    }));
  }

  const points: ChartPoint[] = [];
  let cursor: ISODate | null = first;
  for (let i = 0; i <= span && cursor !== null; i++) {
    points.push({
      date: cursor,
      value: byDate.has(cursor) ? (byDate.get(cursor) ?? null) : null,
    });
    cursor = addDaysUTC(cursor, 1);
  }
  return points;
}

export function TimeSeriesChart({
  city,
  records,
  field,
}: TimeSeriesChartProps) {
  const meta = getPollutantMeta(field);

  const series = useMemo(() => buildSeries(records, field), [records, field]);

  const nonNullCount = useMemo(
    () => series.filter((pt) => pt.value !== null).length,
    [series]
  );

  const unitSuffix = meta.unit ? ` (${meta.unit})` : "";
  const title = `${city} — Daily ${meta.label}${unitSuffix}`;
  const showDots = series.length <= 45;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {meta.unit
            ? `Daily values in ${meta.unit}. Gaps indicate missing records or null readings.`
            : "Unit not specified by the backend. Gaps indicate missing records or null readings."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="sr-only">
          {title}. {nonNullCount} non-null observations across {series.length}{" "}
          calendar days.
        </p>

        {nonNullCount === 0 ? (
          <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-[var(--border)] px-4 text-center text-sm text-[var(--muted-foreground)]">
            No non-null {meta.label} values available in this range.
          </div>
        ) : (
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={series}
                margin={{ top: 12, right: 18, left: 6, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--chart-grid)"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(val: string) => formatShortDate(val)}
                  tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--chart-grid)" }}
                  tickLine={false}
                  minTickGap={32}
                />
                <YAxis
                  tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  label={
                    meta.unit
                      ? {
                          value: meta.unit,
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
                  content={
                    <SeriesTooltip label={meta.label} unit={meta.unit} />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  name={meta.label}
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  connectNulls={false}
                  dot={showDots ? { r: 2.5, fill: "var(--chart-1)", strokeWidth: 0 } : false}
                  activeDot={{ r: 4.5, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
