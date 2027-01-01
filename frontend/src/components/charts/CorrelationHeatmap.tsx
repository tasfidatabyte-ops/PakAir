
import { useMemo } from "react";
import type { CSSProperties } from "react";
import type { DailyRecord } from "../../types/api";

type EnvironmentalField =
  | "pm25"
  | "pm10"
  | "no2"
  | "so2"
  | "co"
  | "o3"
  | "temperature_2m"
  | "relative_humidity_2m"
  | "wind_speed_10m"
  | "surface_pressure"
  | "precipitation";

interface Variable {
  key: EnvironmentalField;
  label: string;
  shortLabel: string;
  unit: string;
  category: "Pollutant" | "Weather";
}

interface CorrelationResult {
  value: number | null;
  samples: number;
}

interface CorrelationHeatmapProps {
  records: DailyRecord[];
}

const VARIABLES: Variable[] = [
  { key: "pm25", label: "PM2.5", shortLabel: "PM2.5", unit: "µg/m³", category: "Pollutant" },
  { key: "pm10", label: "PM10", shortLabel: "PM10", unit: "µg/m³", category: "Pollutant" },
  { key: "no2", label: "Nitrogen dioxide", shortLabel: "NO₂", unit: "µg/m³", category: "Pollutant" },
  { key: "so2", label: "Sulphur dioxide", shortLabel: "SO₂", unit: "µg/m³", category: "Pollutant" },
  { key: "co", label: "Carbon monoxide", shortLabel: "CO", unit: "µg/m³", category: "Pollutant" },
  { key: "o3", label: "Ozone", shortLabel: "O₃", unit: "µg/m³", category: "Pollutant" },
  { key: "temperature_2m", label: "Temperature", shortLabel: "Temp.", unit: "°C", category: "Weather" },
  { key: "relative_humidity_2m", label: "Relative humidity", shortLabel: "Humidity", unit: "%", category: "Weather" },
  { key: "wind_speed_10m", label: "Wind speed", shortLabel: "Wind", unit: "km/h", category: "Weather" },
  { key: "surface_pressure", label: "Surface pressure", shortLabel: "Pressure", unit: "hPa", category: "Weather" },
  { key: "precipitation", label: "Precipitation", shortLabel: "Rain", unit: "mm", category: "Weather" },
];

function calculateCorrelation(
  records: DailyRecord[],
  xKey: EnvironmentalField,
  yKey: EnvironmentalField
): CorrelationResult {
  const pairs: { x: number; y: number }[] = [];

  for (const record of records) {
    const x = record[xKey];
    const y = record[yKey];

    if (
      typeof x === "number" &&
      typeof y === "number" &&
      Number.isFinite(x) &&
      Number.isFinite(y)
    ) {
      pairs.push({ x, y });
    }
  }

  const n = pairs.length;

  if (n < 2) {
    return { value: null, samples: n };
  }

  const meanX = pairs.reduce((sum, pair) => sum + pair.x, 0) / n;
  const meanY = pairs.reduce((sum, pair) => sum + pair.y, 0) / n;

  let numerator = 0;
  let sumSquaredX = 0;
  let sumSquaredY = 0;

  for (const pair of pairs) {
    const dx = pair.x - meanX;
    const dy = pair.y - meanY;

    numerator += dx * dy;
    sumSquaredX += dx * dx;
    sumSquaredY += dy * dy;
  }

  const denominator = Math.sqrt(sumSquaredX * sumSquaredY);

  if (denominator === 0) {
    return { value: null, samples: n };
  }

  return {
    value: Math.max(-1, Math.min(1, numerator / denominator)),
    samples: n,
  };
}

function getCellStyle(value: number | null): CSSProperties {
  if (value === null) {
    return {
      background: "var(--surface-subtle)",
      border: "1px solid var(--border-subtle)",
      color: "var(--muted-foreground)",
    };
  }

  const intensity = Math.round(Math.abs(value) * 78 + 12);

  const color =
    value > 0
      ? `color-mix(in srgb, #20bfa9 ${intensity}%, var(--card))`
      : value < 0
        ? `color-mix(in srgb, #e06464 ${intensity}%, var(--card))`
        : "var(--surface-subtle)";

  return {
    background: color,
    border: "1px solid color-mix(in srgb, var(--border) 65%, transparent)",
    color: "var(--foreground)",
  };
}

export function CorrelationHeatmap({
  records,
}: CorrelationHeatmapProps) {
  const matrix = useMemo(
    () =>
      VARIABLES.map((row) =>
        VARIABLES.map((column) =>
          calculateCorrelation(records, row.key, column.key)
        )
      ),
    [records]
  );

  const pollutantCount = VARIABLES.filter(
    (variable) => variable.category === "Pollutant"
  ).length;

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-sm">

      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                Environmental analytics
              </span>
            </div>

            <h3 className="font-heading text-lg font-bold tracking-tight text-[var(--foreground)] sm:text-xl">
              Environmental Correlation Matrix
            </h3>

            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
              Discover relationships between air pollutants and
              meteorological conditions using Pearson correlation.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-start rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2">
            <span className="text-xs font-semibold text-[var(--foreground)]">
              {records.length.toLocaleString()}
            </span>
            <span className="text-[10px] text-[var(--muted-foreground)]">
              Daily records
            </span>
          </div>
        </div>

        {/* Variable categories */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
            {pollutantCount} AIR POLLUTANTS
          </span>

          <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
            {VARIABLES.length - pollutantCount} WEATHER VARIABLES
          </span>

          <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
            PEARSON METHOD
          </span>
        </div>
      </div>

      {/* Heatmap */}
      <div className="p-3 sm:p-5">
        <div className="overflow-x-auto pb-3">
          <div
            className="min-w-[850px]"
            role="group"
            aria-label="Environmental correlation heatmap"
          >
            {/* Column headings */}
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `116px repeat(${VARIABLES.length}, minmax(0, 1fr))`,
              }}
            >
              <div className="flex items-end pb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                Variables
              </div>

              {VARIABLES.map((variable) => (
                <div
                  key={variable.key}
                  title={`${variable.label} (${variable.unit})`}
                  className="flex min-h-[54px] items-end justify-center pb-2 text-center text-[10px] font-bold text-[var(--muted-foreground)]"
                >
                  <span className="leading-tight">
                    {variable.shortLabel}
                  </span>
                </div>
              ))}
            </div>

            {/* Matrix rows */}
            {VARIABLES.map((row, rowIndex) => (
              <div
                key={row.key}
                className="mb-1.5 grid gap-1.5"
                style={{
                  gridTemplateColumns: `116px repeat(${VARIABLES.length}, minmax(0, 1fr))`,
                }}
              >
                {/* Row heading */}
                <div className="flex items-center gap-2 overflow-hidden pr-1">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      row.category === "Pollutant"
                        ? "bg-[var(--primary)]"
                        : "bg-[#6aa8ea]"
                    }`}
                  />

                  <span
                    className="truncate text-[11px] font-semibold text-[var(--foreground)]"
                    title={`${row.label} (${row.unit})`}
                  >
                    {row.label}
                  </span>
                </div>

                {/* Correlation cells */}
                {VARIABLES.map((column, columnIndex) => {
                  const result = matrix[rowIndex][columnIndex];
                  const value = result.value;
                  const isDiagonal = rowIndex === columnIndex;

                  return (
                    <div
                      key={column.key}
                      className={`group relative flex aspect-square min-h-[42px] items-center justify-center rounded-md transition-all duration-150 hover:z-10 hover:scale-105 hover:border-[var(--primary)] hover:shadow-lg ${
                        isDiagonal ? "ring-1 ring-inset ring-[var(--primary)]/30" : ""
                      }`}
                      style={getCellStyle(value)}
                      title={
                        value === null
                          ? `${row.label} vs ${column.label}: unavailable; ${result.samples} paired observations`
                          : `${row.label} vs ${column.label}: Pearson r = ${value.toFixed(4)}; n = ${result.samples} paired observations`
                      }
                      aria-label={
                        value === null
                          ? `${row.label} and ${column.label}: no valid correlation`
                          : `${row.label} and ${column.label}: correlation ${value.toFixed(3)}, ${result.samples} observations`
                      }
                    >
                      <span className="text-[10px] font-bold tabular-nums sm:text-xs">
                        {value === null ? "—" : value.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Color scale */}
        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
              Correlation strength
            </span>
            <span className="text-[10px] text-[var(--muted-foreground)]">
              Pearson r
            </span>
          </div>

          <div
            className="h-3 w-full rounded-full"
            style={{
              background:
                "linear-gradient(to right, #d65b62 0%, #e7a09a 25%, #8a9aaa 50%, #72cbbd 75%, #20bfa9 100%)",
            }}
          />

          <div className="mt-2 flex justify-between text-[10px] font-semibold tabular-nums text-[var(--muted-foreground)]">
            <span>-1.0</span>
            <span>-0.5</span>
            <span>0</span>
            <span>+0.5</span>
            <span>+1.0</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#d65b62]" />
              Negative
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#8a9aaa]" />
              Near zero
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#20bfa9]" />
              Positive
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--border-subtle)] px-5 py-4">
        <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          Each cell uses paired non-missing daily observations. Hover
          over a cell to inspect its exact coefficient and sample size.
          Correlation measures linear association, not causation.
          Insufficient observations or zero variance produce unavailable
          values.
        </p>
      </div>
    </div>
  );
}
