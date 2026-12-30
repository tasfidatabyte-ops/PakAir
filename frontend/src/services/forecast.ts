import type {
  AllForecastsResponse,
  ForecastFeaturesResponse,
  ForecastResponse,
} from "../types/api";
import { api } from "./api";

export async function getAllForecasts(
  signal?: AbortSignal
): Promise<AllForecastsResponse> {
  // Trailing slash is required; 307 is returned without it.
  // 503 carries the same structured results body on total failure.
  const res = await api.get<AllForecastsResponse>("/api/forecast/", {
    signal,
    validateStatus: (s) => s === 200 || s === 503,
  });
  if (!Array.isArray(res.data?.results)) {
    throw new Error("Forecast service unavailable.");
  }
  return res.data;
}

export async function getForecast(
  city: string,
  signal?: AbortSignal
): Promise<ForecastResponse> {
  const res = await api.get<ForecastResponse>(
    `/api/forecast/${encodeURIComponent(city)}`,
    { signal }
  );
  return res.data;
}

export async function getFeatures(
  city: string,
  signal?: AbortSignal
): Promise<ForecastFeaturesResponse> {
  const res = await api.get<ForecastFeaturesResponse>(
    `/api/forecast/${encodeURIComponent(city)}/features`,
    { signal }
  );
  return res.data;
}
