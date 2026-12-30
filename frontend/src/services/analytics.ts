import type {
  CityStatisticsResponse,
  ComparisonResponse,
  HistoryResponse,
  ISODate,
  OverviewResponse,
} from "../types/api";
import { api } from "./api";

export async function getOverview(
  signal?: AbortSignal
): Promise<OverviewResponse> {
  const res = await api.get<OverviewResponse>("/api/analytics/overview", {
    signal,
  });
  return res.data;
}

export async function getHistory(
  city: string,
  startDate?: ISODate,
  endDate?: ISODate,
  signal?: AbortSignal
): Promise<HistoryResponse> {
  const params: Record<string, string> = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;

  const res = await api.get<HistoryResponse>(
    `/api/analytics/history/${encodeURIComponent(city)}`,
    { params, signal }
  );
  return res.data;
}

export async function getStatistics(
  city: string,
  signal?: AbortSignal
): Promise<CityStatisticsResponse> {
  const res = await api.get<CityStatisticsResponse>(
    `/api/analytics/statistics/${encodeURIComponent(city)}`,
    { signal }
  );
  return res.data;
}

export async function getCompare(
  signal?: AbortSignal
): Promise<ComparisonResponse> {
  const res = await api.get<ComparisonResponse>("/api/analytics/compare", {
    signal,
  });
  return res.data;
}
