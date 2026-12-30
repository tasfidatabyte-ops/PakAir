import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, RefreshCw } from "lucide-react";
import { getOverview } from "../services/analytics";
import { useApi } from "../hooks/useApi";
import { formatCount, formatDate, formatNumber } from "../lib/format";
import { PageHeader } from "../components/common/PageHeader";
import { NoticeBanner } from "../components/common/NoticeBanner";
import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";
import { EmptyState } from "../components/common/EmptyState";
import { CityBarChart } from "../components/charts/CityBarChart";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";

export function OverviewPage() {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useApi(
    (signal) => getOverview(signal),
    []
  );

  const handleSelectCity = (city: string) => {
    navigate(`/air-quality?city=${encodeURIComponent(city)}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Air Quality Overview"
        subtitle="PM2.5 summaries from PakAir's historical daily data."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={refetch}
            disabled={loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        }
      />

      <NoticeBanner>
        Summaries below are computed from historical daily observations across
        each city&apos;s own available date range. They are not live station
        readings.
      </NoticeBanner>

      {loading && (
        <div className="space-y-6">
          <LoadingState variant="cards" count={5} />
          <LoadingState variant="chart" />
        </div>
      )}

      {!loading && error && (
        <ErrorState
          title="Could not load city summaries"
          message={error}
          onRetry={refetch}
        />
      )}

      {!loading && !error && data && data.cities.length === 0 && (
        <EmptyState
          title="No city data available."
          description="The overview endpoint returned an empty city list."
        />
      )}

      {!loading && !error && data && data.cities.length > 0 && (
        <>
          <section
            aria-label="City PM2.5 summary cards"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {data.cities.map((city) => (
              <button
                key={city.city}
                type="button"
                onClick={() => handleSelectCity(city.city)}
                aria-label={`View daily air quality history for ${city.city}`}
                className="group text-left rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <Card className="h-full p-5 transition-colors duration-150 group-hover:border-[var(--accent-text)]">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-heading text-lg font-bold text-[var(--foreground)]">
                      {city.city}
                    </h2>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-[var(--muted-foreground)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-medium text-[var(--muted-foreground)]">
                      Latest recorded PM2.5
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                      <span className="tabular-nums font-heading text-3xl font-bold tracking-tight text-[var(--foreground)]">
                        {formatNumber(city.latest_pm25)}
                      </span>
                      {city.latest_pm25 !== null && (
                        <span className="text-xs font-medium text-[var(--muted-foreground)]">
                          {data.unit}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      {city.latest_date
                        ? `as of ${formatDate(city.latest_date)}`
                        : "Latest date unavailable"}
                    </p>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                    <div>
                      <dt className="text-[var(--muted-foreground)]">Average</dt>
                      <dd className="mt-0.5 tabular-nums font-semibold text-[var(--foreground)]">
                        {formatNumber(city.average_pm25)}
                        {city.average_pm25 !== null ? ` ${data.unit}` : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted-foreground)]">
                        Daily records
                      </dt>
                      <dd className="mt-0.5 tabular-nums font-semibold text-[var(--foreground)]">
                        {formatCount(city.daily_records)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted-foreground)]">Maximum</dt>
                      <dd className="mt-0.5 tabular-nums font-semibold text-[var(--foreground)]">
                        {formatNumber(city.max_pm25)}
                        {city.max_pm25 !== null ? ` ${data.unit}` : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted-foreground)]">Minimum</dt>
                      <dd className="mt-0.5 tabular-nums font-semibold text-[var(--foreground)]">
                        {formatNumber(city.min_pm25)}
                        {city.min_pm25 !== null ? ` ${data.unit}` : ""}
                      </dd>
                    </div>
                  </dl>
                </Card>
              </button>
            ))}
          </section>

          <CityBarChart
            title={`Average PM2.5 by City (${data.unit})`}
            description="Mean daily PM2.5 concentration computed from each city's own recorded history."
            data={data.cities.map((c) => ({
              city: c.city,
              value: c.average_pm25,
            }))}
            unit={data.unit}
            metricLabel="Average PM2.5"
            barColorVar="--chart-1"
            caption="Average over each city's own available records. For a same-dates comparison, see Analytics."
          />

          <p className="text-right text-xs text-[var(--muted-foreground)]">
            Need a like-for-like comparison on shared dates?{" "}
            <Link
              to="/analytics"
              className="font-semibold text-[var(--link)] underline-offset-2 hover:underline"
            >
              Open Analytics
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
