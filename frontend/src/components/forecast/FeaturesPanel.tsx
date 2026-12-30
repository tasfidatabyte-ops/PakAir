import { useEffect, useRef, useState } from "react";
import type { ForecastFeaturesResponse } from "../../types/api";
import { getFeatures } from "../../services/forecast";
import { errorMessage, isCanceledError } from "../../services/api";
import {
  formatDate,
  formatMonthOneBased,
  formatNumber,
  formatWeekdayMonZero,
  PM25_UNIT,
  WEATHER_UNITS,
} from "../../lib/format";
import { LoadingState } from "../common/LoadingState";
import { ErrorState } from "../common/ErrorState";

interface FeaturesPanelProps {
  city: string;
}

interface FeatureRowProps {
  label: string;
  value: string;
  unit?: string | null;
}

function FeatureRow({ label, value, unit }: FeatureRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] py-1.5 last:border-b-0">
      <dt className="text-xs text-[var(--muted-foreground)]">{label}</dt>
      <dd className="tabular-nums text-xs font-semibold text-[var(--foreground)]">
        {value}
        {value !== "—" && unit ? (
          <span className="ml-1 font-normal text-[var(--muted-foreground)]">
            {unit}
          </span>
        ) : null}
      </dd>
    </div>
  );
}

export function FeaturesPanel({ city }: FeaturesPanelProps) {
  const [data, setData] = useState<ForecastFeaturesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef<AbortController | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    inFlightRef.current?.abort();
    const controller = new AbortController();
    inFlightRef.current = controller;

    setLoading(true);
    setError(null);

    getFeatures(city, controller.signal)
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

    return () => {
      controller.abort();
    };
  }, [city, reloadTick]);

  const handleRetry = () => {
    if (loading) return;
    setReloadTick((t) => t + 1);
  };

  return (
    <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--card-elevated)] p-4">
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
        <h4 className="font-heading text-xs font-bold tracking-wide text-[var(--foreground)]">
          Model input values (not live sensor readings)
        </h4>
        {data?.data_as_of && (
          <p className="text-[11px] text-[var(--muted-foreground)]">
            Data as of {formatDate(data.data_as_of)}
          </p>
        )}
      </div>

      {loading && (
        <LoadingState
          variant="spinner"
          message="Loading model inputs…"
          className="py-5"
        />
      )}

      {!loading && error && (
        <ErrorState
          compact
          message={error}
          onRetry={handleRetry}
          retryLabel="Retry"
          className="mt-3"
        />
      )}

      {!loading && !error && data && (
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <section aria-label="PM2.5 history">
            <h5 className="mb-1.5 text-[11px] font-semibold tracking-wider text-[var(--accent-text)] uppercase">
              PM2.5 history
            </h5>
            <dl>
              <FeatureRow
                label="Latest PM2.5 (pm25_t)"
                value={formatNumber(data.features.pm25_t)}
                unit={PM25_UNIT}
              />
              <FeatureRow
                label="1-day lag (pm25_lag_1)"
                value={formatNumber(data.features.pm25_lag_1)}
                unit={PM25_UNIT}
              />
              <FeatureRow
                label="7-day lag (pm25_lag_7)"
                value={formatNumber(data.features.pm25_lag_7)}
                unit={PM25_UNIT}
              />
              <FeatureRow
                label="7-day rolling mean (pm25_roll7_past)"
                value={formatNumber(data.features.pm25_roll7_past)}
                unit={PM25_UNIT}
              />
            </dl>
          </section>

          <section aria-label="Calendar">
            <h5 className="mb-1.5 text-[11px] font-semibold tracking-wider text-[var(--accent-text)] uppercase">
              Calendar
            </h5>
            <dl>
              <FeatureRow
                label="Forecast month"
                value={formatMonthOneBased(data.features.forecast_month)}
              />
              <FeatureRow
                label="Forecast day of week"
                value={formatWeekdayMonZero(data.features.forecast_dayofweek)}
              />
              <FeatureRow
                label="Forecast day of year"
                value={
                  Number.isFinite(data.features.forecast_dayofyear)
                    ? String(Math.round(data.features.forecast_dayofyear))
                    : "—"
                }
              />
            </dl>
          </section>

          <section aria-label="Pollutants">
            <h5 className="mb-1.5 text-[11px] font-semibold tracking-wider text-[var(--accent-text)] uppercase">
              Pollutants
            </h5>
            <dl>
              <FeatureRow label="PM10" value={formatNumber(data.features.pm10)} />
              <FeatureRow label="NO2" value={formatNumber(data.features.no2)} />
              <FeatureRow label="SO2" value={formatNumber(data.features.so2)} />
              <FeatureRow label="CO" value={formatNumber(data.features.co)} />
              <FeatureRow label="O3" value={formatNumber(data.features.o3)} />
            </dl>
            <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
              Units not confirmed by backend documentation.
            </p>
          </section>

          <section aria-label="Weather">
            <h5 className="mb-1.5 text-[11px] font-semibold tracking-wider text-[var(--accent-text)] uppercase">
              Weather
            </h5>
            <dl>
              <FeatureRow
                label="Temperature (2m)"
                value={formatNumber(data.features.temperature_2m)}
                unit={WEATHER_UNITS.temperature_2m}
              />
              <FeatureRow
                label="Relative humidity (2m)"
                value={formatNumber(data.features.relative_humidity_2m)}
                unit={WEATHER_UNITS.relative_humidity_2m}
              />
              <FeatureRow
                label="Wind speed (10m)"
                value={formatNumber(data.features.wind_speed_10m)}
                unit={WEATHER_UNITS.wind_speed_10m}
              />
              <FeatureRow
                label="Surface pressure"
                value={formatNumber(data.features.surface_pressure)}
                unit={WEATHER_UNITS.surface_pressure}
              />
              <FeatureRow
                label="Precipitation"
                value={formatNumber(data.features.precipitation)}
                unit={WEATHER_UNITS.precipitation}
              />
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
