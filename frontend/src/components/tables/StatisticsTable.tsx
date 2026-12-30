import type { CityComparison } from "../../types/api";
import { formatNumber, formatStd } from "../../lib/format";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

interface StatisticsTableProps {
  cities: CityComparison[];
  unit: string;
}

export function StatisticsTable({ cities, unit }: StatisticsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>City comparison summary</CardTitle>
        <CardDescription>
          All values in {unit}, calculated strictly over the shared dates in the
          order returned by the API.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="scroll-container overflow-x-auto border-t border-[var(--border-subtle)]">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[var(--surface-subtle)] text-[var(--muted-foreground)]">
                <th
                  scope="col"
                  className="sticky left-0 z-10 whitespace-nowrap border-b border-r border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-5 py-3 text-xs font-semibold"
                >
                  City
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-4 py-3 text-right text-xs font-semibold"
                >
                  Mean ({unit})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-4 py-3 text-right text-xs font-semibold"
                >
                  Median ({unit})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-4 py-3 text-right text-xs font-semibold"
                >
                  Minimum ({unit})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-4 py-3 text-right text-xs font-semibold"
                >
                  Maximum ({unit})
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap border-b border-[var(--border-subtle)] px-5 py-3 text-right text-xs font-semibold"
                >
                  Standard deviation ({unit})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {cities.map((row) => (
                <tr
                  key={row.city}
                  className="group transition-colors hover:bg-[var(--card-elevated)]"
                >
                  <td className="sticky left-0 z-10 whitespace-nowrap border-r border-[var(--border-subtle)] bg-[var(--card)] px-5 py-3 font-heading font-semibold text-[var(--foreground)] group-hover:bg-[var(--card-elevated)]">
                    {row.city}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-semibold text-[var(--foreground)]">
                    {formatNumber(row.mean)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-[var(--foreground)]">
                    {formatNumber(row.median)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-[var(--foreground)]">
                    {formatNumber(row.min)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-[var(--foreground)]">
                    {formatNumber(row.max)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-5 py-3 text-right text-[var(--foreground)]">
                    {formatStd(row.std)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
