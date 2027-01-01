import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarRange, Hash, RefreshCw } from "lucide-react";
import {
  getCompare,
  getHistory,
  getOverview,
  getStatistics,
} from "../services/analytics";
import { useApi } from "../hooks/useApi";
import {
  formatCount,
  formatDate,
  formatNumber,
  formatStd,
} from "../lib/format";
import { PageHeader } from "../components/common/PageHeader";
import { CitySelector } from "../components/common/CitySelector";
import { MetricCard } from "../components/common/MetricCard";
import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";
import { EmptyState } from "../components/common/EmptyState";
import { CityBarChart } from "../components/charts/CityBarChart";
import { CorrelationHeatmap } from "../components/charts/CorrelationHeatmap";
import { StatisticsTable } from "../components/tables/StatisticsTable";
import { Card } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { Button } from "../components/ui/button";

export function AnalyticsPage() {
  const overview = useApi((signal) => getOverview(signal), []);
  const comparison = useApi((signal) => getCompare(signal), []);


  const cityList = useMemo(
    () => overview.data?.cities.map((c) => c.city) ?? [],
    [overview.data]
  );

  const [selectedCity, setSelectedCity] = useState<string>("");
  const history = useApi(
    (signal) => getHistory(selectedCity, undefined, undefined, signal),
    [selectedCity],
    Boolean(selectedCity)
  );
  useEffect(() => {
    if (cityList.length === 0) return;
    if (selectedCity && cityList.includes(selectedCity)) return;
    setSelectedCity(cityList[0]);
  }, [cityList, selectedCity]);

  const stats = useApi(
    (signal) => getStatistics(selectedCity, signal),
    [selectedCity],
    Boolean(selectedCity)
  );

  const firstCommonDate = comparison.data?.cities[0]?.first_date ?? null;
  const lastCommonDate = comparison.data?.cities[0]?.last_date ?? null;

  return (
    <div className="space-y-10">
      <PageHeader
        title="Analytics"
        subtitle="Descriptive PM2.5 statistics per city and like-for-like comparison across shared dates."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              overview.refetch();
              if (selectedCity) stats.refetch();
              comparison.refetch();
              history.refetch();
            }}
            disabled={overview.loading || stats.loading || comparison.loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${overview.loading || stats.loading || comparison.loading
                ? "animate-spin"
                : ""
                }`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        }
      />

      {/* Section A: City statistics */}
      <section aria-labelledby="section-city-stats" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="section-city-stats"
              className="font-heading text-xl font-bold tracking-tight text-[var(--foreground)]"
            >
              City statistics
            </h2>
            <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
              PM2.5 summary over the selected city&apos;s own available
              observations.
            </p>
          </div>
          {!overview.error && (
            <CitySelector
              id="analytics-city-selector"
              cities={cityList}
              value={selectedCity}
              onChange={setSelectedCity}
              disabled={overview.loading}
            />
          )}
        </div>

        {overview.error && (
          <ErrorState
            title="Could not load city list"
            message={overview.error}
            onRetry={overview.refetch}
          />
        )}

        {!overview.error && (overview.loading || stats.loading) && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <Card key={idx} className="p-5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="mt-3 h-7 w-28" />
              </Card>
            ))}
          </div>
        )}

        {!overview.error && !overview.loading && !stats.loading && stats.error && (
          <ErrorState
            title="Could not load city statistics"
            message={stats.error}
            onRetry={stats.refetch}
          />
        )}

        {!overview.error &&
          !overview.loading &&
          !stats.loading &&
          !stats.error &&
          stats.data &&
          stats.data.observations === 0 && (
            <EmptyState
              title="No PM2.5 observations."
              description={`No valid PM2.5 observations were found for ${stats.data.city}.`}
            />
          )}

        {!overview.error &&
          !overview.loading &&
          !stats.loading &&
          !stats.error &&
          stats.data &&
          stats.data.observations > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Observations"
                value={formatCount(stats.data.observations)}
                context="Days with PM2.5"
                icon={<Hash className="h-4 w-4" />}
              />
              <MetricCard
                label="Mean"
                value={formatNumber(stats.data.mean)}
                unit={stats.data.unit}
              />
              <MetricCard
                label="Median"
                value={formatNumber(stats.data.median)}
                unit={stats.data.unit}
              />
              <MetricCard
                label="Minimum"
                value={formatNumber(stats.data.min)}
                unit={stats.data.unit}
              />
              <MetricCard
                label="Maximum"
                value={formatNumber(stats.data.max)}
                unit={stats.data.unit}
              />
              <MetricCard
                label="Standard deviation"
                value={formatStd(stats.data.std)}
                unit={stats.data.unit}
                context="Sample std (ddof = 1)"
              />
              <MetricCard
                label="First date"
                value={formatDate(stats.data.first_date)}
                icon={<CalendarRange className="h-4 w-4" />}
              />
              <MetricCard
                label="Last date"
                value={formatDate(stats.data.last_date)}
                icon={<CalendarRange className="h-4 w-4" />}
              />
            </div>
          )}
      </section>

      {/* Section B: City comparison */}
      <section
        aria-labelledby="section-city-comparison"
        className="space-y-4 border-t border-[var(--border-subtle)] pt-8"
      >
        <div>
          <h2
            id="section-city-comparison"
            className="font-heading text-xl font-bold tracking-tight text-[var(--foreground)]"
          >
            City comparison
          </h2>
          {comparison.data &&
            comparison.data.common_days > 0 &&
            comparison.data.cities.length > 0 && (
              <p className="mt-1 text-sm font-medium text-[var(--accent-text)]">
                {formatCount(comparison.data.common_days)} days shared by all
                cities, {formatDate(firstCommonDate)} to{" "}
                {formatDate(lastCommonDate)}
              </p>
            )}
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Computed strictly from dates where every city has a PM2.5 reading.
            These values can differ from Overview averages, which cover each
            city&apos;s own dates.
          </p>
        </div>

        {comparison.loading && (
          <div className="space-y-6">
            <LoadingState variant="chart" />
            <LoadingState variant="table" count={5} />
          </div>
        )}

        {!comparison.loading && comparison.error && (
          <ErrorState
            title="Could not load city comparison"
            message={comparison.error}
            onRetry={comparison.refetch}
          />
        )}

        {!comparison.loading &&
          !comparison.error &&
          comparison.data &&
          (comparison.data.common_days === 0 ||
            comparison.data.cities.length === 0) && (
            <EmptyState
              title="No dates are shared by all cities."
              description="Comparison statistics require at least one calendar date with PM2.5 readings across every city."
            />
          )}

        {!comparison.loading &&
          !comparison.error &&
          comparison.data &&
          comparison.data.common_days > 0 &&
          comparison.data.cities.length > 0 && (
            <>
              <CityBarChart
                title={`Mean PM2.5 on Shared Dates (${comparison.data.unit})`}
                description="Average daily PM2.5 for each city over the same dates"
                data={comparison.data.cities.map((c) => ({
                  city: c.city,
                  value: c.mean,
                }))}
                unit={comparison.data.unit}
                metricLabel="Mean PM2.5"
                barColorVar="--chart-2"
              />
              <StatisticsTable
                cities={comparison.data.cities}
                unit={comparison.data.unit}
              />
            </>
          )}
      </section>
      <section
        aria-labelledby="section-correlation"
        className="space-y-4 border-t border-[var(--border-subtle)] pt-8"
      >
        <div>
          <h2
            id="section-correlation"
            className="font-heading text-xl font-bold tracking-tight text-[var(--foreground)]"
          >
            Environmental relationships
          </h2>

          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Explore how air pollutants and weather conditions relate to one another
            in the selected city.
          </p>
        </div>

        {history.loading && <LoadingState variant="chart" />}

        {!history.loading && history.error && (
          <ErrorState
            title="Could not load environmental data"
            message={history.error}
            onRetry={history.refetch}
          />
        )}

        {!history.loading &&
          !history.error &&
          history.data &&
          history.data.records.length === 0 && (
            <EmptyState
              title="No historical records available"
              description={`There are no historical environmental observations available for ${selectedCity}.`}
            />
          )}

        {!history.loading &&
          !history.error &&
          history.data &&
          history.data.records.length > 0 && (
            <CorrelationHeatmap records={history.data.records} />
          )}
      </section>

      {/* Cross-link to Air Quality instead of duplicating history table */}
      <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-heading text-sm font-semibold text-[var(--foreground)]">
            Looking for daily historical records?
          </h3>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
            Inspect daily pollutant series, weather measurements, and hourly
            counts in Air Quality.
          </p>
        </div>
        <Link
          to={
            selectedCity
              ? `/air-quality?city=${encodeURIComponent(selectedCity)}`
              : "/air-quality"
          }
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          Open Air Quality
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Card>
    </div>
  );
}
