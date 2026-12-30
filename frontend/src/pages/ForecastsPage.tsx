import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { AllForecastsResponse, CityForecastResult } from "../types/api";
import { getAllForecasts, getForecast } from "../services/forecast";
import { errorMessage, isCanceledError } from "../services/api";
import { PageHeader } from "../components/common/PageHeader";
import { NoticeBanner } from "../components/common/NoticeBanner";
import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";
import { EmptyState } from "../components/common/EmptyState";
import { ForecastCard } from "../components/forecast/ForecastCard";
import { Button } from "../components/ui/button";

export function ForecastsPage() {
  const [data, setData] = useState<AllForecastsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryingCities, setRetryingCities] = useState<Record<string, boolean>>(
    {}
  );
  const mainAbortRef = useRef<AbortController | null>(null);
  const cityAbortRef = useRef<Record<string, AbortController>>({});

  const loadAll = useCallback(() => {
    mainAbortRef.current?.abort();
    const controller = new AbortController();
    mainAbortRef.current = controller;

    setLoading(true);
    setError(null);

    getAllForecasts(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setData(res);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isCanceledError(err)) return;
        setData(null);
        setError(errorMessage(err));
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadAll();
    return () => {
      mainAbortRef.current?.abort();
      for (const ctrl of Object.values(cityAbortRef.current)) {
        ctrl.abort();
      }
    };
  }, [loadAll]);

  const handleRetryCity = useCallback((city: string) => {
    cityAbortRef.current[city]?.abort();
    const controller = new AbortController();
    cityAbortRef.current[city] = controller;

    setRetryingCities((prev) => ({ ...prev, [city]: true }));

    getForecast(city, controller.signal)
      .then((forecast) => {
        if (controller.signal.aborted) return;
        setData((prev) => {
          if (!prev) return prev;
          const results: CityForecastResult[] = prev.results.map((item) =>
            item.city === city
              ? { city, status: "success", forecast }
              : item
          );
          const succeeded = results.filter((r) => r.status === "success").length;
          const failed = results.length - succeeded;
          return { succeeded, failed, results };
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isCanceledError(err)) return;
        const msg = errorMessage(err);
        setData((prev) => {
          if (!prev) return prev;
          const results: CityForecastResult[] = prev.results.map((item) =>
            item.city === city
              ? {
                  city,
                  status: "error",
                  error: {
                    code:
                      item.status === "error" ? item.error.code : 500,
                    detail: msg,
                  },
                }
              : item
          );
          const succeeded = results.filter((r) => r.status === "success").length;
          const failed = results.length - succeeded;
          return { succeeded, failed, results };
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setRetryingCities((prev) => ({ ...prev, [city]: false }));
        }
      });
  }, []);

  const totalCities = data ? data.succeeded + data.failed : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Forecasts"
        subtitle="Model-generated PM2.5 predictions returned by the PakAir forecasting service."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadAll}
            disabled={loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh all
          </Button>
        }
      />

      <NoticeBanner>
        Each card&apos;s badge (&ldquo;Live forecast&rdquo; or &ldquo;Historical
        estimate&rdquo;) is set strictly by the backend&apos;s{" "}
        <code className="rounded bg-black/5 px-1 py-0.5 text-[11px] font-semibold dark:bg-white/10">
          is_live_forecast
        </code>{" "}
        flag, alongside the explicit forecast date and data-basis date.
      </NoticeBanner>

      {loading && (
        <LoadingState
          variant="cards"
          count={5}
          message="Generating forecasts…"
        />
      )}

      {!loading && error && (
        <ErrorState
          title="Forecast service unreachable"
          message={error}
          onRetry={loadAll}
        />
      )}

      {!loading && !error && data && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm">
            <p className="font-heading font-semibold text-[var(--foreground)]">
              <span className="tabular-nums">{data.succeeded}</span> of{" "}
              <span className="tabular-nums">{totalCities}</span> city forecasts
              available
            </p>
            {data.failed > 0 && (
              <p className="text-xs font-medium text-[var(--error-fg)]">
                {data.failed} {data.failed === 1 ? "city" : "cities"} returned an
                error — retry individually below.
              </p>
            )}
          </div>

          {data.results.length === 0 ? (
            <EmptyState
              title="No forecasts returned."
              description="The forecast service responded without any city results."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.results.map((result) => (
                <ForecastCard
                  key={result.city}
                  result={result}
                  retrying={Boolean(retryingCities[result.city])}
                  onRetryCity={handleRetryCity}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
