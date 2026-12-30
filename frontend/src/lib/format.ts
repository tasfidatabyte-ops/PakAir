import type { ISODate, PollutantField } from "../types/api";

export const EMPTY_VALUE = "—";
export const PM25_UNIT = "µg/m³";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseISODateToUTC(value: ISODate): Date | null {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

function toISODateUTC(date: Date): ISODate {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: ISODate | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const dt = parseISODateToUTC(value);
  if (!dt) return value;
  return dateFormatter.format(dt);
}

export function formatShortDate(value: ISODate | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const dt = parseISODateToUTC(value);
  if (!dt) return value;
  return shortDateFormatter.format(dt);
}

/**
 * Returns an ISO date string N calendar days before `anchor` (UTC math).
 * For an inclusive 90-day window ending on `anchor`, call with `days = 89`.
 */
export function subtractDaysUTC(anchor: ISODate, days: number): ISODate | null {
  const dt = parseISODateToUTC(anchor);
  if (!dt) return null;
  dt.setUTCDate(dt.getUTCDate() - days);
  return toISODateUTC(dt);
}

export function addDaysUTC(dateStr: ISODate, days: number): ISODate | null {
  const dt = parseISODateToUTC(dateStr);
  if (!dt) return null;
  dt.setUTCDate(dt.getUTCDate() + days);
  return toISODateUTC(dt);
}

export function daysBetweenUTC(start: ISODate, end: ISODate): number | null {
  const s = parseISODateToUTC(start);
  const e = parseISODateToUTC(end);
  if (!s || !e) return null;
  return Math.round((e.getTime() - s.getTime()) / 86_400_000);
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 1
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }
  return value.toFixed(decimals);
}

export function formatStd(value: number | null | undefined): string {
  return formatNumber(value, 2);
}

export function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }
  return Math.round(value).toLocaleString("en-US");
}

const WEEKDAYS_MON_ZERO = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function formatWeekdayMonZero(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }
  const idx = Math.round(value);
  return WEEKDAYS_MON_ZERO[idx] ? `${WEEKDAYS_MON_ZERO[idx]} (${idx})` : String(idx);
}

const MONTHS_ONE_BASED = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatMonthOneBased(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }
  const idx = Math.round(value);
  const name = MONTHS_ONE_BASED[idx - 1];
  return name ? `${name} (${idx})` : String(idx);
}

export interface PollutantMeta {
  field: PollutantField;
  label: string;
  unit: string | null; // null = unit not confirmed in backend docs; do not display one
}

export const POLLUTANT_OPTIONS: PollutantMeta[] = [
  { field: "pm25", label: "PM2.5", unit: PM25_UNIT },
  { field: "pm10", label: "PM10", unit: null },
  { field: "no2", label: "NO2", unit: null },
  { field: "so2", label: "SO2", unit: null },
  { field: "co", label: "CO", unit: null },
  { field: "o3", label: "O3", unit: null },
];

export function getPollutantMeta(field: PollutantField): PollutantMeta {
  return (
    POLLUTANT_OPTIONS.find((item) => item.field === field) ?? POLLUTANT_OPTIONS[0]
  );
}

export const WEATHER_UNITS = {
  temperature_2m: "°C",
  relative_humidity_2m: "%",
  wind_speed_10m: "km/h",
  surface_pressure: "hPa",
  precipitation: "mm",
} as const;

export function formatWeatherSource(
  source: "dataset" | "dataset+open-meteo"
): string {
  return source === "dataset+open-meteo" ? "Dataset + Open-Meteo" : "Dataset";
}
