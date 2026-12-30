import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Database,
  RefreshCw,
} from "lucide-react";
import type { CityForecastResult } from "../../types/api";
import {
  formatDate,
  formatNumber,
  formatWeatherSource,
  PM25_UNIT,
} from "../../lib/format";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { NoticeBanner } from "../common/NoticeBanner";
import { FeaturesPanel } from "./FeaturesPanel";

interface ForecastCardProps {
  result: CityForecastResult;
  retrying: boolean;
  onRetryCity: (city: string) => void;
}

export function ForecastCard({
  result,
  retrying,
  onRetryCity,
}: ForecastCardProps) {
  const [showInputs, setShowInputs] = useState(false);

  if (result.status === "error") {
    return (
      <Card className="flex flex-col justify-between border-[var(--error-border)] p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-lg font-bold text-[var(--foreground)]">
              {result.city}
            </h3>
            <Badge variant="error">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              Unavailable ({result.error.code})
            </Badge>
          </div>

          <div className="mt-4 rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] p-3.5 text-sm text-[var(--error-fg)]">
            {result.error.detail || "Forecast could not be generated for this city."}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end border-t border-[var(--border-subtle)] pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRetryCity(result.city)}
            disabled={retrying}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {retrying ? "Retrying…" : "Retry"}
          </Button>
        </div>
      </Card>
    );
  }

  const { forecast } = result;
  // Only is_live_forecast decides the badge. Never infer from dates, clock, or weather_source.
  const isLive = forecast.is_live_forecast === true;

  return (
    <Card className="flex flex-col p-5">
      {/* City header */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg font-bold text-[var(--foreground)]">
          {forecast.city}
        </h3>
        <Badge variant={isLive ? "live" : "historical"}>
          {isLive ? "Live forecast" : "Historical estimate"}
        </Badge>
      </div>

      {/* Prediction kept tightly paired with date and status badge on all screen sizes */}
      <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-4">
        <p className="text-xs font-medium text-[var(--muted-foreground)]">
          Predicted mean PM2.5
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
          <span className="tabular-nums font-heading text-3xl font-bold tracking-tight text-[var(--foreground)]">
            {formatNumber(forecast.prediction)}
          </span>
          <span className="text-sm font-medium text-[var(--muted-foreground)]">
            {PM25_UNIT}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="font-semibold text-[var(--foreground)]">
            Forecast for {formatDate(forecast.forecast_date)}
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            &middot;
          </span>
          <span
            className={
              isLive
                ? "font-medium text-[var(--live-fg)]"
                : "font-medium text-[var(--notice-fg)]"
            }
          >
            {isLive ? "Live forecast" : "Historical estimate"}
          </span>
        </div>
      </div>

      {/* Provenance details */}
      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--muted-foreground)]">Data basis</dt>
          <dd className="font-medium text-[var(--foreground)]">
            Based on data up to {formatDate(forecast.data_as_of)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Weather source
          </dt>
          <dd className="font-medium text-[var(--foreground)]">
            {formatWeatherSource(forecast.weather_source)}
          </dd>
        </div>
      </dl>

      {/* Verbatim warning when non-null */}
      {forecast.warning !== null && forecast.warning.trim().length > 0 && (
        <NoticeBanner className="mt-4">
          <span className="text-xs leading-relaxed">{forecast.warning}</span>
        </NoticeBanner>
      )}

      {/* Toggle model inputs panel */}
      <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowInputs((open) => !open)}
          aria-expanded={showInputs}
          className="w-full justify-between"
        >
          <span>{showInputs ? "Hide model inputs" : "Show model inputs"}</span>
          {showInputs ? (
            <ChevronUp className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
          )}
        </Button>

        {showInputs && <FeaturesPanel city={forecast.city} />}
      </div>
    </Card>
  );
}
