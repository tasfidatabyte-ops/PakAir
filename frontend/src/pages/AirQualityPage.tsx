import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import type { CityOverview, ISODate, PollutantField } from "../types/api";
import { getHistory, getOverview } from "../services/analytics";
import { useApi } from "../hooks/useApi";
import {
  formatCount,
  formatDate,
  POLLUTANT_OPTIONS,
  subtractDaysUTC,
} from "../lib/format";
import { PageHeader } from "../components/common/PageHeader";
import { CitySelector } from "../components/common/CitySelector";
import { DateRangeFilter } from "../components/common/DateRangeFilter";
import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";
import { EmptyState } from "../components/common/EmptyState";
import { NoticeBanner } from "../components/common/NoticeBanner";
import { TimeSeriesChart } from "../components/charts/TimeSeriesChart";
import { HistoryTable } from "../components/tables/HistoryTable";
import { Card } from "../components/ui/card";
import { Select } from "../components/ui/select";
import { Button } from "../components/ui/button";

function getDefaultRangeForCity(cityInfo: CityOverview | undefined): {
  start: ISODate;
  end: ISODate;
  allRecords: boolean;
} {
  if (!cityInfo?.latest_date) {
    return { start: "", end: "", allRecords: true };
  }
  // 90 calendar days inclusive ending on latest_date (never today's clock)
  const start = subtractDaysUTC(cityInfo.latest_date, 89) ?? "";
  return {
    start,
    end: cityInfo.latest_date,
    allRecords: start.length === 0,
  };
}

export function AirQualityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const overview = useApi((signal) => getOverview(signal), []);

  const cityList = useMemo(
    () => overview.data?.cities.map((c) => c.city) ?? [],
    [overview.data]
  );

  const cityMap = useMemo(() => {
    const map = new Map<string, CityOverview>();
    for (const item of overview.data?.cities ?? []) {
      map.set(item.city, item);
    }
    return map;
  }, [overview.data]);

  const [selectedCity, setSelectedCity] = useState<string>("");
  const [startDate, setStartDate] = useState<ISODate>("");
  const [endDate, setEndDate] = useState<ISODate>("");
  const [isAllRecords, setIsAllRecords] = useState<boolean>(false);
  const [pollutant, setPollutant] = useState<PollutantField>("pm25");

  // Initialize selected city once overview loads
  useEffect(() => {
    if (cityList.length === 0) return;

    const queryCity = searchParams.get("city");
    if (selectedCity && cityList.includes(selectedCity)) return;

    const initialCity =
      queryCity && cityList.includes(queryCity) ? queryCity : cityList[0];
    const defaults = getDefaultRangeForCity(cityMap.get(initialCity));
    setSelectedCity(initialCity);
    setStartDate(defaults.start);
    setEndDate(defaults.end);
    setIsAllRecords(defaults.allRecords);
  }, [cityList, cityMap, searchParams, selectedCity]);

  const handleCityChange = (nextCity: string) => {
    setSelectedCity(nextCity);
    const defaults = getDefaultRangeForCity(cityMap.get(nextCity));
    setStartDate(defaults.start);
    setEndDate(defaults.end);
    setIsAllRecords(defaults.allRecords);
    setSearchParams({ city: nextCity }, { replace: true });
  };

  const handleStartDateChange = (value: ISODate) => {
    setStartDate(value);
    setIsAllRecords(value === "" && endDate === "");
  };

  const handleEndDateChange = (value: ISODate) => {
    setEndDate(value);
    setIsAllRecords(startDate === "" && value === "");
  };

  const handleAllRecords = () => {
    setStartDate("");
    setEndDate("");
    setIsAllRecords(true);
  };

  const validationError = useMemo(() => {
    if (!isAllRecords && startDate && endDate && startDate > endDate) {
      return "Start date cannot be later than end date.";
    }
    return null;
  }, [isAllRecords, startDate, endDate]);

  const effectiveStart = !isAllRecords && startDate ? startDate : undefined;
  const effectiveEnd = !isAllRecords && endDate ? endDate : undefined;
  const canFetchHistory = Boolean(selectedCity) && validationError === null;

  const history = useApi(
    (signal) =>
      getHistory(selectedCity, effectiveStart, effectiveEnd, signal),
    [selectedCity, effectiveStart, effectiveEnd],
    canFetchHistory
  );

  const activeRangeLabel = useMemo(() => {
    if (isAllRecords || (!effectiveStart && !effectiveEnd)) {
      return "All available records";
    }
    if (effectiveStart && effectiveEnd) {
      return `${formatDate(effectiveStart)} to ${formatDate(effectiveEnd)}`;
    }
    if (effectiveStart) {
      return `From ${formatDate(effectiveStart)}`;
    }
    return `Up to ${formatDate(effectiveEnd)}`;
  }, [isAllRecords, effectiveStart, effectiveEnd]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Air Quality"
        subtitle="Explore historical daily pollutant and weather observations by city."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (!overview.data) {
                overview.refetch();
              } else if (canFetchHistory) {
                history.refetch();
              }
            }}
            disabled={overview.loading || history.loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                overview.loading || history.loading ? "animate-spin" : ""
              }`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        }
      />

      {overview.error && (
        <ErrorState
          title="Could not load city list"
          message={overview.error}
          onRetry={overview.refetch}
        />
      )}

      {!overview.error && (
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
              <CitySelector
                cities={cityList}
                value={selectedCity}
                onChange={handleCityChange}
                disabled={overview.loading}
              />

              <div className="flex flex-col gap-1.5 sm:w-[152px]">
                <label
                  htmlFor="pollutant-selector"
                  className="text-xs font-medium text-[var(--muted-foreground)]"
                >
                  Chart field
                </label>
                <Select
                  id="pollutant-selector"
                  value={pollutant}
                  onChange={(e) => setPollutant(e.target.value as PollutantField)}
                >
                  {POLLUTANT_OPTIONS.map((opt) => (
                    <option key={opt.field} value={opt.field}>
                      {opt.label}
                      {opt.unit ? ` (${opt.unit})` : ""}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <DateRangeFilter
              startDate={startDate}
              endDate={endDate}
              isAllRecords={isAllRecords}
              validationError={validationError}
              onStartDateChange={handleStartDateChange}
              onEndDateChange={handleEndDateChange}
              onAllRecords={handleAllRecords}
              disabled={overview.loading || !selectedCity}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--muted-foreground)]">
            <p>
              Active range:{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {activeRangeLabel}
              </span>
            </p>
            {history.data && !history.loading && !validationError && (
              <p className="tabular-nums">
                Record count:{" "}
                <span className="font-semibold text-[var(--foreground)]">
                  {formatCount(history.data.count)}
                </span>
              </p>
            )}
          </div>
        </Card>
      )}

      <NoticeBanner>
        Historical daily dataset only. Default date window covers the 90
        calendar days ending on the selected city&apos;s latest recorded date.
      </NoticeBanner>

      {validationError && !history.loading && (
        <EmptyState
          title="Invalid date range"
          description="Adjust the From or To date so the start date is not after the end date."
          action={
            <Button variant="outline" size="sm" onClick={handleAllRecords}>
              Show all records
            </Button>
          }
        />
      )}

      {!validationError && (overview.loading || history.loading) && !overview.error && (
        <div className="space-y-6">
          <LoadingState variant="chart" />
          <LoadingState variant="table" count={8} />
        </div>
      )}

      {!validationError &&
        !overview.loading &&
        !history.loading &&
        !overview.error &&
        history.error && (
          <ErrorState
            title="Could not load historical records"
            message={history.error}
            onRetry={history.refetch}
          />
        )}

      {!validationError &&
        !overview.loading &&
        !history.loading &&
        !overview.error &&
        !history.error &&
        history.data &&
        history.data.count === 0 && (
          <EmptyState
            title="No records in this date range."
            description="Try a wider range or switch to all available records for this city."
            action={
              <Button variant="default" size="sm" onClick={handleAllRecords}>
                All records
              </Button>
            }
          />
        )}

      {!validationError &&
        !overview.loading &&
        !history.loading &&
        !overview.error &&
        !history.error &&
        history.data &&
        history.data.count > 0 && (
          <>
            <TimeSeriesChart
              city={history.data.city}
              records={history.data.records}
              field={pollutant}
            />
            <HistoryTable
              records={history.data.records}
              totalCount={history.data.count}
            />
          </>
        )}
    </div>
  );
}
