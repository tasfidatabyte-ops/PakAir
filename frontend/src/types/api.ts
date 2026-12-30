export type ISODate = string; // "YYYY-MM-DD"

export interface CityOverview {
  city: string;
  latest_pm25: number | null;
  latest_date: ISODate | null;
  daily_records: number;
  average_pm25: number | null;
  max_pm25: number | null;
  min_pm25: number | null;
}
export interface OverviewResponse {
  unit: string;
  cities: CityOverview[];
}

export interface PM25Statistics {
  observations: number;
  mean: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  std: number | null;
  first_date: ISODate | null;
  last_date: ISODate | null;
}
export interface CityStatisticsResponse extends PM25Statistics {
  city: string;
  unit: string;
}
export interface CityComparison extends PM25Statistics {
  city: string;
}
export interface ComparisonResponse {
  unit: string;
  common_days: number;
  cities: CityComparison[];
}

export interface DailyRecord {
  date: ISODate;
  n_hours: number;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  temperature_2m: number | null;
  relative_humidity_2m: number | null;
  wind_speed_10m: number | null;
  surface_pressure: number | null;
  precipitation: number | null;
}
export interface HistoryResponse {
  city: string;
  count: number;
  records: DailyRecord[];
}

export interface ForecastResponse {
  city: string;
  data_as_of: ISODate;
  forecast_date: ISODate;
  is_live_forecast: boolean;
  warning: string | null;
  weather_source: "dataset" | "dataset+open-meteo";
  prediction: number;
}
export interface ForecastError {
  code: number;
  detail: string;
}

// The router OMITS the unused key. It does not send null.
export type CityForecastResult =
  | { city: string; status: "success"; forecast: ForecastResponse; error?: never }
  | { city: string; status: "error"; error: ForecastError; forecast?: never };

export interface AllForecastsResponse {
  succeeded: number;
  failed: number;
  results: CityForecastResult[];
}

export interface ModelFeatures {
  city: string;
  pm25_t: number;
  pm25_lag_1: number;
  pm25_lag_7: number;
  pm25_roll7_past: number;
  forecast_month: number;
  forecast_dayofweek: number; // Monday = 0
  forecast_dayofyear: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  surface_pressure: number;
  precipitation: number;
}
export interface ForecastFeaturesResponse {
  city: string;
  data_as_of: ISODate;
  features: ModelFeatures;
}

export interface ApiError {
  detail:
    | string
    | Array<{
        msg: string;
        loc: (string | number)[];
        type: string;
      }>;
}

export type PollutantField = "pm25" | "pm10" | "no2" | "so2" | "co" | "o3";
