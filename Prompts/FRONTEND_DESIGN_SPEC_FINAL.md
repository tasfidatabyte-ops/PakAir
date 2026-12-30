# PakAir Frontend Specification (Final)

**PakAir: Pakistan's Air Quality Intelligence Platform**
**Tagline:** See the Air. Understand the Future.

The backend code is the source of truth. If a UI element needs a field or route that is not listed here, leave it out. See `BACKEND_API_AUDIT.md` for evidence.

## 1. Verified project overview

A read-only dashboard over a FastAPI backend that offers:

- daily historical PM2.5, pollutant and weather records per city;
- PM2.5 summaries, statistics and a like-for-like city comparison;
- a next-day PM2.5 forecast per city, flagged as live or historical;
- the model's input values.

It offers no live station feed, AQI, map data, alerts, accounts or working assistant.

The dataset is stated to end on **2024-11-30** (project information; not verifiable from the uploaded code). The UI must take all dates from responses and never hardcode this one.

## 2. Confirmed backend API inventory

| Method and route | Parameters | Used by |
|---|---|---|
| `GET /api/analytics/overview` | none | Overview, city lists |
| `GET /api/analytics/history/{city}` | `start_date?`, `end_date?` | Air Quality |
| `GET /api/analytics/statistics/{city}` | none | Analytics |
| `GET /api/analytics/compare` | none | Analytics |
| `GET /api/forecast/` (trailing slash) | none | Forecasts |
| `GET /api/forecast/{city}` | none | Forecasts (retry one city) |
| `GET /api/forecast/{city}/features` | none | Forecasts (model inputs) |
| `GET /`, `GET /health` | none | Developer checks only; no UI |
| `POST /api/assistant/chat` | `{message}` | **Not called**; returns 501 |

## 3. Exact response schemas

Copy into `src/types/api.ts`. Field names are exactly as sent. Write these by hand: the OpenAPI document types these responses only as generic objects.

```ts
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
export interface OverviewResponse { unit: string; cities: CityOverview[] }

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
export interface CityStatisticsResponse extends PM25Statistics { city: string; unit: string }
export interface CityComparison extends PM25Statistics { city: string }
export interface ComparisonResponse { unit: string; common_days: number; cities: CityComparison[] }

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
export interface HistoryResponse { city: string; count: number; records: DailyRecord[] }

export interface ForecastResponse {
  city: string;
  data_as_of: ISODate;
  forecast_date: ISODate;
  is_live_forecast: boolean;
  warning: string | null;
  weather_source: "dataset" | "dataset+open-meteo";
  prediction: number;
}
export interface ForecastError { code: number; detail: string }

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
export interface ForecastFeaturesResponse { city: string; data_as_of: ISODate; features: ModelFeatures }

export interface ApiError { detail: string | Array<{ msg: string; loc: (string | number)[]; type: string }> }
```

## 4. Corrected navigation

Show four destinations. The other three of the seven planned stay out of the sidebar, with no "coming soon" links.

| Order | Label | Route | Icon (Lucide) |
|---|---|---|---|
| 1 | Overview | `/` | `LayoutDashboard` |
| 2 | Air Quality | `/air-quality` | `Wind` |
| 3 | Analytics | `/analytics` | `ChartColumn` |
| 4 | Forecasts | `/forecasts` | `TrendingUp` |

Hidden: Explore Map, AI Assistant, Data & Methodology. Settings is replaced by a theme toggle in the header. Unknown routes redirect to `/`.

## 5. Supported frontend pages

Overview, Air Quality, Analytics, Forecasts.

## 6. Exact page content

### 6.1 Overview
- **Title:** Air Quality Overview. **Subtitle:** "PM2.5 summaries from PakAir's historical daily data."
- **One card per returned city:** city; latest recorded PM2.5 with `unit`; "as of {latest_date}"; average; maximum; minimum; daily records.
- **Chart:** bar chart of `average_pm25` by city. Caption: "Average over each city's own available records. For a same-dates comparison, see Analytics."
- **Excluded:** live badges, trend arrows, percentage changes, AQI colours, health advice, weather, map.

### 6.2 Air Quality
- **City selector**, filled from `/overview`. Send the city string exactly as returned.
- **From / To** date inputs, plus **All records**.
  - Default: the 90 calendar days ending on that city's `latest_date`. **Never count back from today**; that would return nothing for historical data.
  - If `latest_date` is null, send no dates.
  - Block From later than To before sending.
- **Record count** from `count`.
- **Time-series chart** of one field at a time, default PM2.5. Selector: `pm25`, `pm10`, `no2`, `so2`, `co`, `o3`. One field per chart, because units differ or are unknown.
- **Table:** all `DailyRecord` fields, `n_hours` labelled "PM2.5 hours". Newest first for reading, 25 rows per page (client-side).
- Null shows as "—" and breaks the chart line. If calendar days are missing from `records`, break the line there too.

### 6.3 Analytics
**A. City statistics** (city selector)
- Cards: Observations, Mean, Median, Minimum, Maximum, Standard deviation, First date, Last date.

**B. City comparison**
- Header line: "{common_days} days shared by all cities, {first_date} to {last_date}".
- Bar chart of `mean`, in the order returned.
- Table: city, mean, median, minimum, maximum, standard deviation. Do not repeat observations and dates per row: they are identical for every city.
- If `common_days` is 0: empty state, "No dates are shared by all cities."
- Do not place these figures beside overview averages as if they were the same measure.

The blueprint's "Historical records" section is removed. Link to Air Quality instead.

### 6.4 Forecasts
**Data:** one call to `GET /api/forecast/`.

- **Summary:** "{succeeded} of {succeeded + failed} city forecasts available".
- **Card per success:**
  - Status badge: `is_live_forecast === true` shows **"Live forecast"**; anything else shows **"Historical estimate"**.
  - City.
  - Predicted mean PM2.5 (µg/m³), from `prediction`.
  - "Forecast for {forecast_date}".
  - "Based on data up to {data_as_of}".
  - `warning`, verbatim, in a visible notice when not null. Never hidden in a tooltip.
  - Weather source: `dataset` shows "Dataset"; `dataset+open-meteo` shows "Dataset + Open-Meteo".
- **Card per error:** city, `error.detail`, and a Retry button calling `GET /api/forecast/{city}`.
- **"Show model inputs"** opens a panel that calls `/features` only when opened. Title: "Model input values (not live sensor readings)". Group as PM2.5 history, calendar, pollutants, weather. On failure, show the message inside the panel only.

**Forecast integrity rules**
1. Never write "tomorrow" or "today" about a forecast.
2. Never infer "live" from `weather_source`, the dates or the clock. Only `is_live_forecast` decides.
3. Keep the badge and date next to the number at every screen size.
4. Never hardcode the warning text or example values.

## 7. Supported metrics and charts

| Metric | Source | Unit |
|---|---|---|
| Latest, average, max, min PM2.5 | overview | response `unit` |
| Mean, median, min, max, std | statistics, compare | response `unit` |
| Daily PM2.5 | history | µg/m³ (schema; no `unit` field) |
| Prediction | forecast | µg/m³ (schema; no `unit` field) |
| Temperature, humidity, wind, pressure, precipitation | history, features | °C, %, km/h, hPa, mm (schema) |
| PM10, NO2, SO2, CO, O3 | history, features | **show no unit** until confirmed |
| Counts | `daily_records`, `observations`, `common_days`, `count`, `n_hours` | count |

Charts: (1) overview average bar, (2) history line, (3) comparison mean bar. No others.

Display numbers to one decimal place (two for standard deviation). Do not round stored values.

## 8. Required reusable components

| Component | Responsibility |
|---|---|
| `AppLayout`, `Sidebar`, `Header` | Shell, navigation, theme toggle |
| `PageHeader` | Title and subtitle |
| `MetricCard` | Label, value, unit, context |
| `CitySelector` | Controlled select |
| `DateRangeFilter` | From, To, All records |
| `TimeSeriesChart` | History line |
| `CityBarChart` | Overview and comparison bars |
| `HistoryTable`, `StatisticsTable` | Tables |
| `ForecastCard`, `FeaturesPanel` | Forecast display |
| `LoadingState`, `ErrorState`, `EmptyState` | Request states |
| `ThemeProvider` | Theme preference |

Date formatting can be a function (`formatDate`), not a `DataDateLabel` component.

## 9. API integration mapping

| UI | Call | When |
|---|---|---|
| Overview | `getOverview()` | page load |
| Air Quality selector | `getOverview()` | page load |
| Air Quality data | `getHistory(city, start?, end?)` | city or dates change |
| Analytics A | `getStatistics(city)` | city change |
| Analytics B | `getCompare()` | page load |
| Forecasts | `getAllForecasts()` | page load |
| City retry | `getForecast(city)` | button |
| Model inputs | `getFeatures(city)` | panel opens |

```ts
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30_000,
});
// No Authorization or custom headers: CORS allows Content-Type only.

export async function getAllForecasts(signal?: AbortSignal) {
  const res = await api.get<AllForecastsResponse>("/api/forecast/", {
    signal,
    validateStatus: (s) => s === 200 || s === 503, // 503 carries per-city errors
  });
  if (!Array.isArray(res.data?.results)) throw new Error("Forecast service unavailable.");
  return res.data;
}

export function errorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return "Cannot reach the PakAir API.";
    const d = e.response.data?.detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d)) return d.map((x) => x.msg).join("; ");
  }
  return e instanceof Error ? e.message : "The request could not be completed.";
}
```

- Wrap city names in `encodeURIComponent`.
- Cancel outdated requests with `AbortController`, so a slow response cannot overwrite a newer selection.
- Format dates with `timeZone: "UTC"`, so they never shift by a day.

## 10. Loading, error and empty states

| Area | Loading | Empty | Error |
|---|---|---|---|
| Overview | Card and chart skeletons | `cities: []`: "No city data available." | 503/500 message + Retry |
| Air Quality | Table and chart skeletons | `count: 0`: "No records in this date range." + All records | 404 unknown city; 422 invalid dates; 503; Retry |
| Statistics | Card skeletons | `observations: 0`: "No PM2.5 observations." | message + Retry |
| Comparison | Skeleton | `common_days: 0` or no cities | message + Retry |
| Forecasts | Skeletons; "Generating forecasts…" | `results: []` | All failed (503): show each city's error. Network failure: page error |
| Model inputs | Spinner in panel | — | Panel-only message |

Each section fails independently. Never substitute sample values.

## 11. Light and dark themes

Light is the default. Store the choice in `localStorage` (wrapped in try/catch) and toggle a `dark` class on `<html>`.

| Token | Light | Dark |
|---|---|---|
| `--background` | `#F4F7FA` Cloud White | `#0B192B` Midnight Navy |
| `--card` | `#FFFFFF` | `#11263B` (derived) |
| `--foreground` | `#0B192B` | `#F4F7FA` |
| `--muted-foreground` | `#526178` (derived) | `#9FB0C3` (derived) |
| `--sidebar` | `#123D52` Deep Ocean | `#123D52` |
| `--primary` (fills) | `#20BFA9` Aqua Teal | `#20BFA9` |
| `--primary-foreground` | `#0B192B` | `#0B192B` |
| `--accent-text` / chart 1 | `#0F766E` (derived) | `#20BFA9` |
| Chart 2 / links | `#2B6CB0` (derived) | `#6AA8EA` (derived) |

The brand palette is unchanged. Derived shades exist for contrast:

- Aqua Teal on white is 2.3:1, too faint for text or thin chart lines. Use `#0F766E` (5.5:1) there.
- Put navy, not white, text on teal fills (7.7:1 against 2.3:1).
- Slate `#64748B` on Cloud White is 4.4:1, just under 4.5:1. Keep Slate for borders, icons and text on white cards.

The historical-data notice uses amber (light `#92400E` on `#FFFBEB`; dark `#FCD34D` on `#2A2110`) with an icon and words. It marks data freshness only. No green-to-red scale on PM2.5 values.

**Typography:** Manrope 600–700 for headings; Inter for body, labels and numbers; `tabular-nums` on measurements. Provide system-font fallbacks.

## 12. Responsive layout

| Width | Sidebar | Content |
|---|---|---|
| < 768px | Hidden; opens as a drawer | 1 column, 16px padding, stacked filters |
| 768–1023px | Icon rail | 2-column cards |
| ≥ 1024px | Expanded, user-collapsible | 3 or 4 columns, max width about 1280px |

- Tables scroll inside their own container; keep the date or city column sticky.
- Charts use `ResponsiveContainer` with a fixed height of 260–320px.
- Icon-only buttons need accessible labels and visible focus.

## 13. Folder structure

```text
frontend/
├── src/
│   ├── components/
│   │   ├── ui/          # shadcn
│   │   ├── layout/      # AppLayout, Sidebar, Header
│   │   ├── common/      # PageHeader, MetricCard, states, CitySelector, DateRangeFilter
│   │   ├── charts/      # TimeSeriesChart, CityBarChart
│   │   ├── tables/      # HistoryTable, StatisticsTable
│   │   └── forecast/    # ForecastCard, FeaturesPanel
│   ├── pages/           # Overview, AirQuality, Analytics, Forecasts
│   ├── services/        # api, analytics, forecast
│   ├── types/api.ts
│   ├── contexts/ThemeContext.tsx
│   ├── hooks/useApi.ts
│   ├── lib/             # utils, format
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env                 # VITE_API_BASE_URL=http://127.0.0.1:8000
└── vite.config.ts       # server: { port: 5173, strictPort: true }
```

No frontend repository was uploaded. If one exists, inspect it first.

## 14. Excluded features

| Feature | Why |
|---|---|
| Explore Map, markers, stations | No route returns coordinates or stations |
| AI Assistant, prompts, citations, history | Route returns 501; no response model |
| AQI values, categories, health advice | Backend calculates none |
| Live readings | Data is historical; no live route |
| Forecast horizon, confidence interval, forecast trend chart | Not returned |
| Model metrics (MAE, RMSE) | No route |
| Histograms, box plots, seasonal, monthly, correlation | No route; out of scope |
| Export, alerts, notifications, login, profiles | No backend support or product need |
| Data & Methodology page | Content not verified |

## 15. Remaining backend dependencies

**Needed only for excluded pages**
- Assistant: implement the RAG route and define its response model.
- Map: add a route that returns verified coordinates, plus station data if stations are wanted.

**Confirm before release (no code change needed)**
1. Units for PM10, NO2, SO2, CO and O3.
2. How `is_live_forecast`, `warning` and `forecast_date` are set (`feature_service.py`).
3. The city names returned by analytics match those used by the forecast service and model.
4. Deployed frontend URL is set in `HAWAWATCH_CORS_ORIGINS`.

**Optional later improvements (not required, and not made here)**
- `response_model` on data routes, for typed and validated responses.
- A `unit` field on history and forecast responses.
- Let `/features` send null for missing lags instead of returning 500.

## 16. Implementation checklist

- [ ] Types match section 3, including omitted `forecast` / `error` keys.
- [ ] `/api/forecast/` has its trailing slash and accepts 503 with a results body.
- [ ] String and array `detail` errors both display.
- [ ] Default history range is anchored on `latest_date`.
- [ ] Nulls show "—", not 0.
- [ ] Forecast badge depends only on `is_live_forecast`; warning is visible.
- [ ] No unit shown for undocumented pollutants.
- [ ] No mock data, invented fields, AQI colours or "live" wording.
- [ ] Only four navigation items.
- [ ] Loading, empty, error and retry states work.
- [ ] Both themes are readable; layouts work at 375, 768 and 1280px.
- [ ] Dev server runs on port 5173.
- [ ] Backend files and routes are unchanged.
