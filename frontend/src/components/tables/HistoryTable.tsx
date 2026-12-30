import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DailyRecord } from "../../types/api";
import {
  formatCount,
  formatDate,
  formatNumber,
  PM25_UNIT,
  WEATHER_UNITS,
} from "../../lib/format";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

interface HistoryTableProps {
  records: DailyRecord[];
  totalCount: number;
}

const PAGE_SIZE = 25;

export function HistoryTable({ records, totalCount }: HistoryTableProps) {
  const [page, setPage] = useState(1);

  const sortedNewestFirst = useMemo(() => {
    return [...records].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [records]);

  const totalPages = Math.max(1, Math.ceil(sortedNewestFirst.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [records]);

  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageRows = sortedNewestFirst.slice(startIdx, startIdx + PAGE_SIZE);
  const showStart = sortedNewestFirst.length === 0 ? 0 : startIdx + 1;
  const showEnd = Math.min(startIdx + PAGE_SIZE, sortedNewestFirst.length);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Daily records</CardTitle>
          <CardDescription>
            {formatCount(totalCount)} returned{" "}
            {totalCount === 1 ? "record" : "records"}, newest first. Pollutant units
            other than PM2.5 are not specified by the backend.
          </CardDescription>
        </div>
        {sortedNewestFirst.length > 0 && (
          <p className="shrink-0 text-xs tabular-nums text-[var(--muted-foreground)]">
            Showing {formatCount(showStart)}–{formatCount(showEnd)} of{" "}
            {formatCount(sortedNewestFirst.length)}
          </p>
        )}
      </CardHeader>

      <CardContent className="p-0">
        <div className="scroll-container overflow-x-auto border-t border-[var(--border-subtle)]">
          <table className="w-full min-w-[1160px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[var(--surface-subtle)] text-[var(--muted-foreground)]">
                <th
                  scope="col"
                  className="sticky left-0 z-10 whitespace-nowrap border-b border-r border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs font-semibold"
                >
                  Date
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  PM2.5 hours
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  PM2.5 ({PM25_UNIT})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  PM10
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  NO2
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  SO2
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  CO
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  O3
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  Temp ({WEATHER_UNITS.temperature_2m})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  Humidity ({WEATHER_UNITS.relative_humidity_2m})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  Wind ({WEATHER_UNITS.wind_speed_10m})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-3 py-3 text-right text-xs font-semibold"
                >
                  Pressure ({WEATHER_UNITS.surface_pressure})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-4 py-3 text-right text-xs font-semibold"
                >
                  Precip ({WEATHER_UNITS.precipitation})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {pageRows.map((row) => (
                <tr
                  key={row.date}
                  className="group transition-colors hover:bg-[var(--card-elevated)]"
                >
                  <td className="sticky left-0 z-10 whitespace-nowrap border-r border-[var(--border-subtle)] bg-[var(--card)] px-4 py-2.5 font-medium text-[var(--foreground)] group-hover:bg-[var(--card-elevated)]">
                    {formatDate(row.date)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--muted-foreground)]">
                    {formatCount(row.n_hours)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right font-semibold text-[var(--foreground)]">
                    {formatNumber(row.pm25)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.pm10)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.no2)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.so2)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.co)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.o3)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.temperature_2m)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.relative_humidity_2m)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.wind_speed_10m)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.surface_pressure)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-2.5 text-right text-[var(--foreground)]">
                    {formatNumber(row.precipitation)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 sm:flex-row">
            <p className="text-xs tabular-nums text-[var(--muted-foreground)]">
              Page {safePage} of {totalPages} ({PAGE_SIZE} rows per page)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
